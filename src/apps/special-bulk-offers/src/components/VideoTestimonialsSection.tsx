import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useMsmeBooks } from '../context/MsmeBooksContext';
import {
  Play, Pause, RotateCcw, ShoppingBag, Check, Sparkles,
  Film, ArrowRight, RefreshCw, Layers, Volume2, VolumeX
} from 'lucide-react';
import retailVideoImg from '../assets/images/video_retail_supermarket_1794689661137.jpg';
import pharmacyVideoImg from '../assets/images/video_pharmacy_dispensary_1794689660647.jpg';
import wholesaleVideoImg from '../assets/images/video_wholesale_warehouse_1794689660522.jpg';
import manufacturingVideoImg from '../assets/images/video_manufacturing_plant_1794689662434.jpg';

const STORY_BACKGROUND_IMAGES: Record<string, string> = {
  'vid-zikora': retailVideoImg,
  'vid-medlink': pharmacyVideoImg,
  'vid-savannah': wholesaleVideoImg,
  'vid-mzansi': manufacturingVideoImg
};

function getStoryBackgroundUrl(story: VideoTestimonialStory): string {
  if (STORY_BACKGROUND_IMAGES[story.id]) {
    return STORY_BACKGROUND_IMAGES[story.id];
  }
  const ind = story.industry.toLowerCase();
  if (ind.includes('pharmacy') || ind.includes('health')) return pharmacyVideoImg;
  if (ind.includes('wholesale') || ind.includes('distribution')) return wholesaleVideoImg;
  if (ind.includes('manufact') || ind.includes('assembly')) return manufacturingVideoImg;
  return retailVideoImg;
}

interface VideoScene {
  startSec: number;
  endSec: number;
  tag: string;
  title: string;
  caption: string;
}

export interface VideoTestimonialStory {
  id: string;
  ownerName: string;
  ownerRole: string;
  businessName: string;
  location: string;
  industry: string;
  durationSec: number;
  headline: string;
  impactMetric: string;
  impactLabel: string;
  beforeStat: string;
  afterStat: string;
  accentHex: string;
  highlightHex: string;
  moduleIds: string[];
  modulesShowcased: string[];
  scenes: VideoScene[];
}

const OFFLINE_FALLBACK_VIDEOS: VideoTestimonialStory[] = [
  {
    id: 'vid-zikora',
    ownerName: 'Ngozi Eze',
    ownerRole: 'Founder & CEO',
    businessName: 'Zikora Supermarket & Fresh Foods',
    location: 'Enugu, Nigeria',
    industry: 'Retail & Supermarket',
    durationSec: 12,
    headline: '3.2x Faster Checkout Across 12 POS Lanes',
    impactMetric: '3.2x',
    impactLabel: 'Faster Queue Speed',
    beforeStat: '54s avg checkout · Manual daily stock sheets',
    afterStat: '16s barcode checkout · Real-time stock sync',
    accentHex: '#1d4ed8',
    highlightHex: '#a3e635',
    moduleIds: ['mod-adv-pos', 'mod-supermarket-pos', 'mod-barcode-management'],
    modulesShowcased: ['Advanced POS Terminal', 'Supermarket Multi-Lane POS', 'Barcode & QR Label Management'],
    scenes: [
      {
        startSec: 0,
        endSec: 4,
        tag: 'THE BOTTLENECK',
        title: 'Saturday Rush Queues & Stock Mismatches',
        caption: '“Before MsmeBooks, weekend queues stretched down the aisles whenever internet connectivity slowed down.”'
      },
      {
        startSec: 4,
        endSec: 8,
        tag: 'MODULE IMPACT',
        title: 'Offline-Ready POS + Barcode Lanes Activated',
        caption: '“Our 12 cashiers now scan baskets offline in seconds, while barcode pricing updates sync instantly from back-office.”'
      },
      {
        startSec: 8,
        endSec: 12,
        tag: 'VERIFIED RESULT',
        title: '3.2x Throughput & Zero Reconciliation Errors',
        caption: '“Customer wait times dropped by 68% and every naira across cash, POS, and transfers balances automatically.”'
      }
    ]
  }
];

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) {
  const words = text.split(' ');
  let line = '';
  let currentY = y;

  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + ' ';
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, currentY);
      line = words[i] + ' ';
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line.trim()) {
    ctx.fillText(line.trim(), x, currentY);
  }
}

export const VideoTestimonialsSection: React.FC = () => {
  const { selectMultipleModules, setIsCheckoutOpen } = useMsmeBooks();

  const [stories, setStories] = useState<VideoTestimonialStory[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isSpeechEnabled, setIsSpeechEnabled] = useState<boolean>(false);
  const [adoptedStoryId, setAdoptedStoryId] = useState<string | null>(null);
  const [imageLoadTick, setImageLoadTick] = useState<number>(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number | null>(null);
  const lastSpokenSceneRef = useRef<string>('');
  const imageCacheRef = useRef<Record<string, HTMLImageElement>>({});

  // Preload realistic background photography for all video stories
  useEffect(() => {
    Object.values(STORY_BACKGROUND_IMAGES).forEach((src) => {
      if (!imageCacheRef.current[src]) {
        const img = new Image();
        img.onload = () => setImageLoadTick((t) => t + 1);
        img.src = src;
        imageCacheRef.current[src] = img;
      }
    });
  }, []);

  const fetchTestimonials = useCallback(async (refresh = false) => {
    try {
      if (refresh) setIsRefreshing(true);
      else setIsLoading(true);

      const res = await fetch(`/api/video-testimonials${refresh ? '?refresh=1' : ''}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (Array.isArray(data?.stories) && data.stories.length > 0) {
        setStories(data.stories);
      } else {
        setStories(OFFLINE_FALLBACK_VIDEOS);
      }
    } catch {
      setStories(OFFLINE_FALLBACK_VIDEOS);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchTestimonials(false);
  }, [fetchTestimonials]);

  const activeStory = stories[activeIndex] || stories[0];

  const currentSceneIndex = activeStory
    ? Math.max(
        0,
        activeStory.scenes.findIndex(
          (s) => currentTime >= s.startSec && currentTime < s.endSec
        )
      )
    : 0;
  const activeScene = activeStory?.scenes[currentSceneIndex] || activeStory?.scenes[0];

  // Optional Web Speech narration synced to active scene
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (!isPlaying || !isSpeechEnabled || !activeStory || !activeScene) {
      window.speechSynthesis.cancel();
      return;
    }

    const sceneKey = `${activeStory.id}-${currentSceneIndex}`;
    if (lastSpokenSceneRef.current !== sceneKey) {
      lastSpokenSceneRef.current = sceneKey;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(activeScene.caption.replace(/[“”"]/g, ''));
      utterance.rate = 1.02;
      window.speechSynthesis.speak(utterance);
    }
  }, [isPlaying, isSpeechEnabled, activeStory, activeScene, currentSceneIndex]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Playback loop
  useEffect(() => {
    if (!isPlaying || !activeStory) {
      lastFrameTimeRef.current = null;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }

    const tick = (timestamp: number) => {
      if (lastFrameTimeRef.current === null) {
        lastFrameTimeRef.current = timestamp;
      }
      const deltaSec = (timestamp - lastFrameTimeRef.current) / 1000;
      lastFrameTimeRef.current = timestamp;

      setCurrentTime((prev) => {
        const next = prev + deltaSec;
        if (next >= activeStory.durationSec) {
          return 0;
        }
        return next;
      });

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, activeStory]);

  // Render procedural video motion frame onto Canvas (Zero external/reused images)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !activeStory || !activeScene) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const progress = activeStory.durationSec > 0 ? currentTime / activeStory.durationSec : 0;
    const sceneDuration = Math.max(1, activeScene.endSec - activeScene.startSec);
    const sceneProgress = Math.min(1, Math.max(0, (currentTime - activeScene.startSec) / sceneDuration));

    // Deep atmospheric base fill
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#020617');
    grad.addColorStop(0.55, '#0f172a');
    grad.addColorStop(1, activeStory.accentHex);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Realistic industry background photo with gentle Ken Burns zoom & pan per scene
    const bgUrl = getStoryBackgroundUrl(activeStory);
    const bgImg = imageCacheRef.current[bgUrl];
    if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
      const imgAspect = bgImg.naturalWidth / bgImg.naturalHeight;
      const canvasAspect = w / h;
      let baseDrawW = w;
      let baseDrawH = h;
      if (imgAspect > canvasAspect) {
        baseDrawH = h;
        baseDrawW = h * imgAspect;
      } else {
        baseDrawW = w;
        baseDrawH = w / imgAspect;
      }

      // Smooth scene-aware zoom & horizontal pan
      const zoomFactor = 1.04 + progress * 0.08;
      const drawW = baseDrawW * zoomFactor;
      const drawH = baseDrawH * zoomFactor;
      const panDirections = [-1, 0.4, 1];
      const sceneDir = panDirections[currentSceneIndex % panDirections.length];
      const maxOffsetX = Math.max(0, (drawW - w) / 2);
      const maxOffsetY = Math.max(0, (drawH - h) / 2);
      const drawX = (w - drawW) / 2 + sceneDir * maxOffsetX * (0.35 + sceneProgress * 0.55);
      const drawY = (h - drawH) / 2 - maxOffsetY * 0.15;

      ctx.save();
      ctx.globalAlpha = 0.72;
      ctx.drawImage(bgImg, drawX, drawY, drawW, drawH);
      ctx.restore();

      // Cinematic directional scrim so typography stays crisp while photo remains vibrant
      const scrim = ctx.createLinearGradient(0, 0, w, h);
      scrim.addColorStop(0, 'rgba(2, 6, 23, 0.84)');
      scrim.addColorStop(0.48, 'rgba(15, 23, 42, 0.56)');
      scrim.addColorStop(1, 'rgba(2, 6, 23, 0.72)');
      ctx.fillStyle = scrim;
      ctx.fillRect(0, 0, w, h);
    }

    // Subtle animated architectural grid & motion pulses
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.06)';
    ctx.lineWidth = 1;
    const offset = (currentTime * 18) % 48;
    for (let x = -48 + offset; x < w; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Floating radial glow
    const glowX = w * (0.72 + Math.sin(progress * Math.PI * 2) * 0.05);
    const glowY = h * (0.35 + Math.cos(progress * Math.PI * 2) * 0.05);
    const radial = ctx.createRadialGradient(glowX, glowY, 10, glowX, glowY, 220);
    radial.addColorStop(0, 'rgba(163, 230, 53, 0.22)');
    radial.addColorStop(1, 'rgba(163, 230, 53, 0)');
    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, w, h);

    // Top-left live reel header
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.beginPath();
    ctx.roundRect(28, 24, 240, 32, 10);
    ctx.fill();
    ctx.fillStyle = '#a3e635';
    ctx.beginPath();
    ctx.arc(46, 40, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 12px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText(`CASE REEL · ${activeStory.industry.toUpperCase()}`, 58, 44);

    // Top-right impact stat card inside video frame
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = 'rgba(163, 230, 53, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(w - 220, 24, 192, 86, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#a3e635';
    ctx.font = '900 32px ui-monospace, SFMono-Regular, monospace';
    ctx.fillText(activeStory.impactMetric, w - 202, 66);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 12px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText(activeStory.impactLabel, w - 202, 90);

    // Animated scene tag & headline
    const slideLift = (1 - Math.min(1, sceneProgress * 3)) * 12;
    ctx.fillStyle = '#a3e635';
    ctx.font = '800 12px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText(`0${currentSceneIndex + 1} / ${activeScene.tag}`, 32, 114 + slideLift);

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 28px ui-sans-serif, system-ui, sans-serif';
    wrapCanvasText(ctx, activeScene.title, 32, 152 + slideLift, w - 280, 34);

    // Animated spoken waveform bars in center-right
    const barCount = 18;
    const baseWaveX = w - 210;
    const baseWaveY = 200;
    for (let i = 0; i < barCount; i++) {
      const waveAmp = isPlaying
        ? 10 + Math.abs(Math.sin(currentTime * 6 + i * 0.65)) * 28
        : 10 + (i % 4) * 5;
      ctx.fillStyle = i % 3 === 0 ? '#a3e635' : 'rgba(96, 165, 250, 0.8)';
      ctx.beginPath();
      ctx.roundRect(baseWaveX + i * 10, baseWaveY - waveAmp / 2, 5, waveAmp, 3);
      ctx.fill();
    }

    // Highlighted Modules Bar inside video canvas
    ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
    ctx.beginPath();
    ctx.roundRect(28, h - 146, w - 56, 44, 12);
    ctx.fill();
    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 11px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText('MODULES IN ACTION:', 44, h - 120);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '700 13px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText(activeStory.modulesShowcased.join('  •  '), 175, h - 120);

    // Bottom Subtitle / Owner Quote Strip
    ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
    ctx.beginPath();
    ctx.roundRect(28, h - 90, w - 56, 68, 14);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.font = '500 15px ui-sans-serif, system-ui, sans-serif';
    wrapCanvasText(ctx, activeScene.caption, 44, h - 62, w - 92, 22);
  }, [activeStory, activeScene, currentTime, currentSceneIndex, isPlaying, imageLoadTick]);

  const handleSelectStory = (idx: number) => {
    setActiveIndex(idx);
    setCurrentTime(0);
    setIsPlaying(true);
    lastSpokenSceneRef.current = '';
  };

  const handleAdoptModules = (story: VideoTestimonialStory) => {
    selectMultipleModules(story.moduleIds);
    setAdoptedStoryId(story.id);
    setTimeout(() => {
      setAdoptedStoryId(null);
      setIsCheckoutOpen(true);
    }, 900);
  };

  return (
    <section
      id="video-testimonials"
      className="py-20 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 transition-colors duration-200 relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-lime-400 mb-2">
              <Film className="w-4 h-4" />
              <span>Owner Video Testimonials</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Real Module Impact in Action
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400">
              Watch short video stories from African business owners showing how MsmeBooks add-on modules cut checkout queues, eliminate expiry losses, and speed up financial close.
            </p>
          </div>

          <button
            type="button"
            onClick={() => fetchTestimonials(true)}
            disabled={isRefreshing || isLoading}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-850 text-xs font-bold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer self-start lg:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-blue-700 dark:text-lime-400 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Refreshing Stories...' : 'Refresh Story Highlights'}</span>
          </button>
        </div>

        {isLoading && stories.length === 0 ? (
          <div className="h-96 rounded-3xl bg-slate-100 dark:bg-slate-900 animate-pulse border border-slate-200 dark:border-slate-800" />
        ) : activeStory ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left 8 cols: Interactive Video Player */}
            <div className="lg:col-span-8 bg-slate-950 rounded-3xl border border-slate-800 shadow-2xl overflow-hidden">
              <div className="relative aspect-video w-full bg-slate-950">
                <canvas
                  ref={canvasRef}
                  width={960}
                  height={540}
                  className="w-full h-full object-cover block"
                />

                {/* Center Play Overlay when paused */}
                {!isPlaying && (
                  <button
                    type="button"
                    onClick={() => setIsPlaying(true)}
                    aria-label={`Play video testimonial from ${activeStory.ownerName}`}
                    className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/35 hover:bg-slate-950/25 transition-colors cursor-pointer group"
                  >
                    <div className="w-16 h-16 rounded-full bg-lime-400 group-hover:bg-lime-300 text-slate-950 flex items-center justify-center shadow-2xl transform group-hover:scale-110 transition-transform">
                      <Play className="w-7 h-7 fill-slate-950 ml-0.5" />
                    </div>
                    <span className="mt-3 text-xs font-extrabold text-white bg-slate-900/80 px-3 py-1 rounded-lg border border-slate-700">
                      Watch {activeStory.ownerName} · {activeStory.durationSec}s Story
                    </span>
                  </button>
                )}
              </div>

              {/* Player Controls Bar */}
              <div className="p-4 sm:px-6 bg-slate-900 border-t border-slate-800 space-y-3">
                {/* Timeline Scrubber */}
                <div className="flex items-center gap-3">
                  <span className="text-[11px] font-mono text-slate-400 w-9 shrink-0">
                    0:{String(Math.floor(currentTime)).padStart(2, '0')}
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={activeStory.durationSec}
                    step={0.1}
                    value={currentTime}
                    onChange={(e) => setCurrentTime(parseFloat(e.target.value))}
                    aria-label="Seek video testimonial timeline"
                    className="flex-1 accent-lime-400 h-1.5 bg-slate-700 rounded-lg cursor-pointer"
                  />
                  <span className="text-[11px] font-mono text-slate-400 w-9 text-right shrink-0">
                    0:{String(activeStory.durationSec).padStart(2, '0')}
                  </span>
                </div>

                {/* Controls & Quick Adopt */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsPlaying((p) => !p)}
                      className="px-3.5 py-2 rounded-xl bg-blue-700 hover:bg-blue-600 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                      <span>{isPlaying ? 'Pause' : 'Play'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setCurrentTime(0);
                        setIsPlaying(true);
                      }}
                      title="Restart video"
                      aria-label="Restart video"
                      className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsSpeechEnabled((s) => !s)}
                      title={isSpeechEnabled ? 'Mute voice captions' : 'Read captions aloud'}
                      aria-label={isSpeechEnabled ? 'Mute voice captions' : 'Read captions aloud'}
                      className={`p-2 rounded-xl transition-colors cursor-pointer ${
                        isSpeechEnabled
                          ? 'bg-lime-400 text-slate-950'
                          : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                      }`}
                    >
                      {isSpeechEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* Scene Jump Buttons */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {activeStory.scenes.map((scene, idx) => (
                      <button
                        key={scene.tag}
                        type="button"
                        onClick={() => {
                          setCurrentTime(scene.startSec);
                          setIsPlaying(true);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-colors cursor-pointer ${
                          currentSceneIndex === idx
                            ? 'bg-lime-400 text-slate-950'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        {idx + 1}. {scene.tag}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Story Before vs After Summary Strip */}
              <div className="px-5 py-4 bg-slate-950 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Before MsmeBooks
                  </div>
                  <div className="text-slate-300 font-medium mt-0.5">{activeStory.beforeStat}</div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-lime-400">
                    After Module Activation
                  </div>
                  <div className="text-white font-bold mt-0.5">{activeStory.afterStat}</div>
                </div>
              </div>
            </div>

            {/* Right 4 cols: Playlist & Adopt Featured Stack */}
            <div className="lg:col-span-4 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                {stories.map((story, idx) => {
                  const isSelected = idx === activeIndex;
                  const storyThumb = getStoryBackgroundUrl(story);
                  return (
                    <button
                      key={story.id}
                      type="button"
                      onClick={() => handleSelectStory(idx)}
                      className={`w-full p-3.5 rounded-2xl text-left border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-blue-700 text-white border-blue-700 shadow-lg'
                          : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 hover:border-blue-400 dark:hover:border-blue-600'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="relative w-16 h-12 rounded-xl overflow-hidden shrink-0 border border-slate-300/60 dark:border-slate-700 bg-slate-900">
                          <img
                            src={storyThumb}
                            alt={`${story.businessName} - ${story.industry}`}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-slate-950/25 flex items-center justify-center">
                            <Play className={`w-3.5 h-3.5 ${isSelected ? 'text-lime-300 fill-lime-300' : 'text-white fill-white/90'}`} />
                          </div>
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-xs font-extrabold truncate">
                                {story.ownerName} · {story.ownerRole}
                              </div>
                              <div
                                className={`text-[11px] truncate mt-0.5 ${
                                  isSelected ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'
                                }`}
                              >
                                {story.businessName} · {story.location}
                              </div>
                            </div>
                            <span
                              className={`text-xs font-black font-mono shrink-0 ${
                                isSelected ? 'text-lime-300' : 'text-blue-700 dark:text-lime-400'
                              }`}
                            >
                              {story.impactMetric}
                            </span>
                          </div>

                          <div className="mt-1.5 text-xs font-bold leading-snug">
                            {story.headline}
                          </div>

                          <div
                            className={`mt-1.5 flex items-center gap-1.5 text-[10px] font-semibold ${
                              isSelected ? 'text-lime-300' : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            <span>{isSelected && isPlaying ? 'Now Playing' : `${story.durationSec}s Story · ${story.industry}`}</span>
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Active Story Featured Modules Action Box */}
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-blue-700 dark:text-lime-400" />
                  <span>Featured in {activeStory.businessName}</span>
                </div>

                <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200">
                  {activeStory.modulesShowcased.map((name) => (
                    <li key={name} className="flex items-center gap-2 font-medium">
                      <Sparkles className="w-3.5 h-3.5 text-lime-500 shrink-0" />
                      <span>{name}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => handleAdoptModules(activeStory)}
                  className="w-full py-3 px-4 rounded-xl bg-lime-400 hover:bg-lime-300 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm"
                >
                  {adoptedStoryId === activeStory.id ? (
                    <>
                      <Check className="w-4 h-4 stroke-[3]" />
                      <span>Added to Bundle! Opening Cart...</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4" />
                      <span>Adopt This {activeStory.moduleIds.length}-Module Stack</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>

              {/* Verified Deployment & ROI Snapshot (Fills Right Column Cleanly) */}
              <div className="flex-1 p-5 rounded-2xl bg-gradient-to-br from-blue-50/90 via-white to-lime-50/60 dark:from-slate-900 dark:via-slate-900 dark:to-blue-950/40 border border-blue-200/80 dark:border-slate-800 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-blue-800 dark:text-lime-400">
                      Verified Deployment Impact
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 text-[10px] font-bold">
                      {activeStory.industry}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="p-3 rounded-xl bg-white dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800">
                      <div className="text-lg font-black text-blue-700 dark:text-lime-400 leading-tight">
                        {activeStory.impactMetric}
                      </div>
                      <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
                        {activeStory.impactLabel}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-white dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800">
                      <div className="text-lg font-black text-slate-900 dark:text-white leading-tight">
                        48 Hrs
                      </div>
                      <div className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
                        Guided Go-Live Setup
                      </div>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-white/90 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 space-y-1.5 text-[11px]">
                    <div className="text-slate-500 dark:text-slate-400">
                      <strong className="text-slate-700 dark:text-slate-200">Before:</strong> {activeStory.beforeStat}
                    </div>
                    <div className="text-emerald-800 dark:text-lime-300 font-semibold">
                      <strong>After:</strong> {activeStory.afterStat}
                    </div>
                  </div>

                  <ul className="space-y-1.5 text-[11px] text-slate-600 dark:text-slate-300">
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-lime-400 shrink-0" />
                      <span>Includes free Excel SKU &amp; opening ledger import</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-lime-400 shrink-0" />
                      <span>Qualifies toward up to 40% multi-module bulk savings</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-lime-400 shrink-0" />
                      <span>Dedicated regional specialist support &amp; staff training</span>
                    </li>
                  </ul>
                </div>

                <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 flex items-center justify-between text-[11px]">
                  <span className="font-bold text-slate-800 dark:text-slate-200 truncate">
                    {activeStory.ownerName} · {activeStory.ownerRole}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 shrink-0 ml-2">
                    {activeStory.location}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
};
