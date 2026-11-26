import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  X,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Film,
  Sparkles,
  CheckCircle2,
  Clock,
  ExternalLink,
  Layers,
  RotateCcw,
} from 'lucide-react';
import { TemplateItem } from '../types/marketplace';

interface VideoWalkthroughModalProps {
  template: TemplateItem;
  onClose: () => void;
  onOpenLivePreview?: (template: TemplateItem) => void;
}

interface WalkthroughChapter {
  id: string;
  title: string;
  timestampSec: number;
  timestampLabel: string;
  description: string;
  previewImage: string;
}

const formatSeconds = (sec: number): string => {
  const mins = Math.floor(sec / 60);
  const rem = Math.floor(sec % 60);
  return `${mins}:${rem.toString().padStart(2, '0')}`;
};

const getEmbedUrl = (url: string): string | null => {
  try {
    const ytMatch = url.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
    );
    if (ytMatch && ytMatch[1]) {
      return `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&rel=0`;
    }
    const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (vimeoMatch && vimeoMatch[1]) {
      return `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`;
    }
  } catch {
    // ignore malformed URL
  }
  return null;
};

export const VideoWalkthroughModal: React.FC<VideoWalkthroughModalProps> = ({
  template,
  onClose,
  onOpenLivePreview,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const gallery = useMemo(
    () => [template.thumbnail, ...(template.previewImages || [])].filter(Boolean),
    [template]
  );

  const chapters: WalkthroughChapter[] = useMemo(() => {
    const demoChapters = (template.demoPages || []).slice(0, 4).map((page, index) => ({
      id: page.id,
      title: page.name,
      timestampSec: index * 12,
      timestampLabel: formatSeconds(index * 12),
      description:
        template.features[index] ||
        `Live walkthrough of ${page.name} (${page.path}) synced with MsmeBooks.`,
      previewImage: gallery[index % gallery.length] || template.thumbnail,
    }));

    if (demoChapters.length > 0) {
      return demoChapters;
    }

    return [
      {
        id: 'intro',
        title: 'Storefront & Design Overview',
        timestampSec: 0,
        timestampLabel: '0:00',
        description: template.tagline,
        previewImage: template.thumbnail,
      },
      {
        id: 'sync',
        title: 'MsmeBooks Back Office Sync',
        timestampSec: 12,
        timestampLabel: '0:12',
        description: `Connected modules: ${template.compatibleModules.join(', ')}`,
        previewImage: gallery[1] || template.thumbnail,
      },
    ];
  }, [template, gallery]);

  const rawVideoUrl = template.videoUrl?.trim() || '';
  const embedUrl = rawVideoUrl ? getEmbedUrl(rawVideoUrl) : null;
  const hasDirectVideo = Boolean(rawVideoUrl && !embedUrl);

  const [videoFailed, setVideoFailed] = useState(false);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [isStoryPlaying, setIsStoryPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(chapters.length * 12);

  const useStoryboardFallback = !rawVideoUrl || (hasDirectVideo && videoFailed);

  // Keyboard Escape close
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  // Interactive storyboard playback timer when no stream URL or stream unavailable
  useEffect(() => {
    if (!useStoryboardFallback || !isStoryPlaying) return;
    const total = Math.max(24, chapters.length * 12);
    const interval = window.setInterval(() => {
      setCurrentTime((prev) => {
        const next = prev + 1;
        if (next >= total) {
          setActiveChapterIdx(0);
          return 0;
        }
        const computedIdx = Math.min(chapters.length - 1, Math.floor(next / 12));
        setActiveChapterIdx(computedIdx);
        return next;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [useStoryboardFallback, isStoryPlaying, chapters.length]);

  const handleSelectChapter = (idx: number) => {
    const chapter = chapters[idx];
    if (!chapter) return;
    setActiveChapterIdx(idx);
    setCurrentTime(chapter.timestampSec);

    if (hasDirectVideo && !videoFailed && videoRef.current) {
      const targetTime =
        duration > 0
          ? Math.min(chapter.timestampSec, Math.max(0, duration - 1))
          : chapter.timestampSec;
      videoRef.current.currentTime = targetTime;
      videoRef.current.play().catch(() => {
        // autoplay policy safe guard
      });
    } else if (useStoryboardFallback) {
      setIsStoryPlaying(true);
    }
  };

  const activeChapter = chapters[activeChapterIdx] || chapters[0];

  return (
    <div
      className="fixed inset-0 z-[60] bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-2 sm:p-5 overflow-y-auto animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Video walkthrough for ${template.title}`}
    >
      <div
        className="bg-slate-900 text-white rounded-3xl shadow-2xl max-w-5xl w-full overflow-hidden border border-slate-700/80 flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="px-5 py-3.5 bg-slate-950/90 border-b border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#0F52BA] flex items-center justify-center shrink-0">
              <Film className="w-4 h-4 text-[#84CC16]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#84CC16] text-[#0A3D91]">
                  Guided Video Tour
                </span>
                <span className="text-[11px] text-slate-400 truncate">v{template.version}</span>
              </div>
              <h3 className="text-sm sm:text-base font-extrabold text-white truncate">
                {template.title}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onOpenLivePreview && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenLivePreview(template);
                }}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-100 transition-colors cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5 text-[#84CC16]" />
                <span>Interactive Live Demo</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Close video walkthrough"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Video + Chapters Main Grid */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12">
          {/* Player Canvas (8 cols) */}
          <div className="lg:col-span-8 bg-black flex flex-col justify-between">
            <div className="relative aspect-video w-full bg-slate-950 overflow-hidden">
              {embedUrl ? (
                <iframe
                  src={embedUrl}
                  title={`${template.title} Video Walkthrough`}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : hasDirectVideo && !videoFailed ? (
                <video
                  ref={videoRef}
                  src={rawVideoUrl}
                  poster={template.thumbnail}
                  controls
                  autoPlay
                  muted={isMuted}
                  playsInline
                  onLoadedMetadata={(e) => {
                    const dur = e.currentTarget.duration;
                    if (dur && Number.isFinite(dur)) {
                      setDuration(Math.floor(dur));
                    }
                  }}
                  onTimeUpdate={(e) => {
                    const t = e.currentTarget.currentTime;
                    setCurrentTime(Math.floor(t));
                    const idx = chapters.reduce(
                      (acc, ch, i) => (t >= ch.timestampSec ? i : acc),
                      0
                    );
                    setActiveChapterIdx(idx);
                  }}
                  onError={() => setVideoFailed(true)}
                  className="w-full h-full object-contain bg-black"
                />
              ) : (
                /* Interactive Guided Storyboard Player Fallback */
                <div className="relative w-full h-full overflow-hidden">
                  <img
                    src={activeChapter?.previewImage || template.thumbnail}
                    alt={activeChapter?.title || template.title}
                    className={`w-full h-full object-cover transition-transform duration-1000 ${
                      isStoryPlaying ? 'scale-105' : 'scale-100'
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-slate-950/40" />

                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900/85 border border-slate-700 text-[11px] font-bold text-[#84CC16] backdrop-blur-xs">
                      <Sparkles className="w-3 h-3" />
                      <span>Interactive Guided Tour</span>
                    </span>
                  </div>

                  {/* Storyboard Chapter Caption Overlay */}
                  <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6 space-y-3">
                    <div>
                      <span className="text-[11px] font-mono font-bold text-[#84CC16]">
                        CHAPTER {activeChapterIdx + 1} OF {chapters.length} ·{' '}
                        {activeChapter?.timestampLabel}
                      </span>
                      <h4 className="text-base sm:text-lg font-black text-white mt-0.5">
                        {activeChapter?.title}
                      </h4>
                      <p className="text-xs text-slate-200 mt-1 line-clamp-2">
                        {activeChapter?.description}
                      </p>
                    </div>

                    {/* Scrubber Bar & Controls */}
                    <div className="space-y-2">
                      <progress
                        value={currentTime}
                        max={duration}
                        className="w-full h-1.5 rounded-full overflow-hidden appearance-none [&::-webkit-progress-bar]:bg-slate-700 [&::-webkit-progress-value]:bg-[#84CC16] [&::-moz-progress-bar]:bg-[#84CC16]"
                      />

                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setIsStoryPlaying((p) => !p)}
                            className="px-3 py-1 rounded-lg bg-[#0F52BA] hover:bg-[#0A3D91] text-white font-bold flex items-center gap-1.5 cursor-pointer"
                          >
                            {isStoryPlaying ? (
                              <>
                                <Pause className="w-3.5 h-3.5" />
                                <span>Pause</span>
                              </>
                            ) : (
                              <>
                                <Play className="w-3.5 h-3.5 fill-current" />
                                <span>Play Tour</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleSelectChapter(0)}
                            className="p-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-slate-200 cursor-pointer"
                            title="Restart walkthrough"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>

                          <span className="font-mono text-[11px] text-slate-300">
                            {formatSeconds(currentTime)} / {formatSeconds(duration)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Stream Info Bar */}
            <div className="px-5 py-3 bg-slate-900 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
              <div className="flex items-center gap-2 min-w-0">
                <Layers className="w-4 h-4 text-[#84CC16] shrink-0" />
                <span className="truncate font-semibold">
                  Modules covered: {template.compatibleModules.join(' • ')}
                </span>
              </div>

              {hasDirectVideo && !videoFailed && (
                <button
                  type="button"
                  onClick={() => setIsMuted((m) => !m)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold cursor-pointer"
                >
                  {isMuted ? (
                    <>
                      <VolumeX className="w-3.5 h-3.5" />
                      <span>Unmute</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5 text-[#84CC16]" />
                      <span>Audio On</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Right Guided Walkthrough Chapters Sidebar (4 cols) */}
          <div className="lg:col-span-4 bg-slate-900 border-t lg:border-t-0 lg:border-l border-slate-800 p-4 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#84CC16]" />
                  <span>Walkthrough Chapters</span>
                </h4>
                <span className="text-[11px] font-semibold text-slate-400">
                  {chapters.length} steps
                </span>
              </div>

              <div className="space-y-2">
                {chapters.map((chapter, idx) => {
                  const isActive = idx === activeChapterIdx;
                  return (
                    <button
                      key={chapter.id}
                      type="button"
                      onClick={() => handleSelectChapter(idx)}
                      className={`w-full text-left p-2.5 rounded-xl border transition-all cursor-pointer flex items-start gap-2.5 ${
                        isActive
                          ? 'bg-[#0F52BA]/25 border-[#0F52BA] shadow-xs'
                          : 'bg-slate-800/60 border-slate-700/70 hover:bg-slate-800'
                      }`}
                    >
                      <span
                        className={`px-1.5 py-0.5 rounded font-mono text-[10px] font-bold shrink-0 mt-0.5 ${
                          isActive
                            ? 'bg-[#84CC16] text-[#0A3D91]'
                            : 'bg-slate-700 text-slate-300'
                        }`}
                      >
                        {chapter.timestampLabel}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">{chapter.title}</p>
                        <p className="text-[11px] text-slate-400 line-clamp-2 mt-0.5 leading-snug">
                          {chapter.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Key Highlights */}
              <div className="pt-2 border-t border-slate-800 space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                  Walkthrough Highlights
                </span>
                {template.features.slice(0, 3).map((feat, idx) => (
                  <div key={idx} className="flex items-start gap-1.5 text-[11px] text-slate-300">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#84CC16] shrink-0 mt-0.5" />
                    <span className="line-clamp-1">{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-white transition-colors cursor-pointer"
            >
              Back to Template Details
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
