import React, { useState } from 'react';
import { 
  Play, 
  CheckCircle2, 
  Volume2, 
  Maximize2, 
  RotateCcw, 
  Sparkles,
  ArrowRight,
  Clock,
  Layers
} from 'lucide-react';

import { useLanguage } from '../context/LanguageContext';
import videoWalkthroughCoverImg from '../assets/images/video_walkthrough_cover_1795470486290.jpg';

interface VideoSectionProps {
  onOpenVideoModal: (chapterIndex?: number) => void;
}

export const VideoSection: React.FC<VideoSectionProps> = ({ onOpenVideoModal }) => {
  const { t } = useLanguage();
  const [activeChapter, setActiveChapter] = useState(0);

  const CHAPTERS = [
    { number: 1, title: 'Record transactions', time: '0:24', desc: 'Instant mobile receipt capture & POS sales sync' },
    { number: 2, title: 'Organize your books', time: '0:48', desc: 'Automated double-entry categorization to general ledger' },
    { number: 3, title: 'Reconcile your bank', time: '1:15', desc: '98.6% auto-matching across 45+ African banks' },
    { number: 4, title: 'Review tax and compliance records', time: '1:45', desc: 'VAT, WHT and statutory schedules readiness gauge' },
    { number: 5, title: 'Close your financial year', time: '2:10', desc: '5-step guided pipeline with period lock' },
    { number: 6, title: 'Generate financial reports', time: '2:35', desc: '1-click auditor binders & IFRS Balance Sheets' },
  ];

  return (
    <section 
      id="video-walkthrough-section"
      className="py-16 lg:py-24 bg-[#0b1528] text-white relative overflow-hidden"
    >
      {/* Ambient background glows */}
      <div className="absolute -top-32 left-1/4 w-96 h-96 bg-[#0652CC]/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 right-1/4 w-96 h-96 bg-[#84cc16]/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-[#84cc16] text-xs font-bold mb-4 uppercase tracking-wider">
            <Play className="w-3.5 h-3.5 fill-[#84cc16]" />
            <span>{t('video.badge')}</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight mb-5 font-display">
            {t('video.heading')}
          </h2>

          <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
            {t('video.subtitle')}
          </p>
        </div>

        {/* Cinematic Video Player Mockup */}
        <div className="max-w-5xl mx-auto mb-12">
          <div className="relative rounded-3xl overflow-hidden border border-white/15 shadow-2xl bg-slate-900 group">
            
            {/* Cinematic Photography Thumbnail */}
            <div className="relative aspect-video w-full overflow-hidden">
              <img
                src={videoWalkthroughCoverImg}
                alt="African business owner and professional accountant sitting across a modern office table looking at laptop displaying MsmeBooks dashboard"
                className="w-full h-full object-cover object-center group-hover:scale-102 transition-transform duration-700 opacity-80"
                referrerPolicy="no-referrer"
              />

              {/* Dark vignette overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b1528] via-[#0b1528]/40 to-transparent" />

              {/* Floating UI Elements over video */}
              <div className="absolute top-6 left-6 flex items-center gap-3">
                <div className="px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-xs font-bold text-white flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#84cc16] animate-pulse" />
                  <span>4K Walkthrough • Live Product UI</span>
                </div>
                <div className="hidden sm:flex px-3 py-1.5 rounded-full bg-[#0866FF]/80 backdrop-blur-md text-xs font-semibold text-white">
                  Duration: 2 mins 40 secs
                </div>
              </div>

              {/* Center Play Button */}
              <div className="absolute inset-0 flex items-center justify-center">
                <button
                  type="button"
                  id="main-video-play-btn"
                  onClick={() => onOpenVideoModal(activeChapter)}
                  className="relative group/play flex items-center justify-center w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#84cc16] text-[#0866FF] shadow-2xl shadow-[#84cc16]/50 hover:scale-110 active:scale-95 transition-all duration-300"
                  aria-label="Play MsmeBooks Product Tour Video"
                >
                  <div className="absolute -inset-3 rounded-full bg-[#84cc16]/30 animate-ping opacity-75" />
                  <Play className="w-8 h-8 sm:w-10 sm:h-10 fill-[#0866FF] ml-1.5" />
                </button>
              </div>

              {/* Bottom Video HUD Overlay */}
              <div className="absolute bottom-6 inset-x-6 flex items-center justify-between text-xs text-white">
                <div>
                  <div className="text-[#84cc16] font-bold uppercase tracking-wider text-[10px]">
                    Current Segment: Chapter {CHAPTERS[activeChapter].number}
                  </div>
                  <div className="text-sm font-bold text-white">
                    {CHAPTERS[activeChapter].title}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenVideoModal(activeChapter)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/20 hover:bg-white/30 backdrop-blur-md font-bold text-white transition-colors"
                >
                  <span>Watch Product Demo</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#84cc16]" />
                </button>
              </div>
            </div>

            {/* Video Scrubber & Progress Bar Simulation */}
            <div className="bg-slate-950 px-6 py-3 border-t border-white/10 flex items-center justify-between gap-4 text-xs text-slate-400">
              <div className="flex items-center gap-3">
                <button 
                  type="button" 
                  onClick={() => onOpenVideoModal(activeChapter)}
                  className="hover:text-white"
                >
                  <Play className="w-4 h-4 fill-current" />
                </button>
                <span>{CHAPTERS[activeChapter].time} / 2:40</span>
              </div>

              {/* Progress track */}
              <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden relative">
                <div 
                  className="h-full bg-gradient-to-r from-[#0866FF] via-[#0652CC] to-[#84cc16] rounded-full"
                  style={{ width: `${((activeChapter + 1) / 6) * 100}%` }}
                />
              </div>

              <div className="flex items-center gap-3">
                <Volume2 className="w-4 h-4 hover:text-white cursor-pointer" />
                <Maximize2 
                  className="w-4 h-4 hover:text-white cursor-pointer" 
                  onClick={() => onOpenVideoModal(activeChapter)}
                />
              </div>
            </div>

          </div>
        </div>

        {/* 6 Walkthrough Chapters List */}
        <div className="max-w-5xl mx-auto">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center justify-between">
            <span>Video Chapters & Topics Covered:</span>
            <span className="text-[#84cc16]">Click any chapter to preview</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {CHAPTERS.map((ch, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setActiveChapter(idx);
                  onOpenVideoModal(idx);
                }}
                className={`text-left p-4 rounded-2xl border transition-all duration-200 flex flex-col justify-between ${
                  activeChapter === idx
                    ? 'bg-white/15 border-[#84cc16] shadow-lg'
                    : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono font-bold text-[#84cc16]">
                    0{ch.number}
                  </span>
                  <span className="text-[10px] font-semibold text-slate-400 bg-white/10 px-2 py-0.5 rounded">
                    {ch.time}
                  </span>
                </div>
                <div className="text-sm font-bold text-white mb-1">
                  {ch.title}
                </div>
                <div className="text-xs text-slate-400 leading-normal">
                  {ch.desc}
                </div>
              </button>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
};
