import React, { useEffect, useState } from 'react';
import { MsmeBooksLogo } from './MsmeBooksLogo';

interface BrandedSplashScreenProps {
  /** Minimum display duration in ms before fading out (default: 1200) */
  durationMs?: number;
  onComplete?: () => void;
}

export const BrandedSplashScreen: React.FC<BrandedSplashScreenProps> = ({
  durationMs = 1200,
  onComplete,
}) => {
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => {
      setIsFadingOut(true);
    }, durationMs);

    const doneTimer = setTimeout(() => {
      setIsDismissed(true);
      onComplete?.();
    }, durationMs + 420);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [durationMs, onComplete]);

  if (isDismissed) return null;

  return (
    <div
      id="branded-splash-screen"
      role="status"
      aria-live="polite"
      aria-label="Loading MsmeBooks Enterprise"
      className={`fixed inset-0 z-[200] flex flex-col items-center justify-center bg-gradient-to-br from-[#072644] via-[#0A365C] to-[#0F4C81] text-white px-6 transition-opacity duration-400 ease-out ${
        isFadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Subtle Background Pattern & Glow */}
      <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#84CC16_1px,transparent_1px)] [background-size:26px_26px] pointer-events-none" />
      <div className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-[#84CC16]/12 blur-3xl animate-pulse pointer-events-none" />

      {/* Centered Logo & Loading Indicator */}
      <div className="relative z-10 flex flex-col items-center text-center space-y-6 max-w-xs w-full">
        {/* Animated Halo Ring around Logo */}
        <div className="relative flex items-center justify-center">
          <div className="absolute -inset-4 rounded-3xl border border-[#84CC16]/25 animate-ping opacity-30 pointer-events-none" />
          <div className="p-4 sm:p-5 rounded-3xl bg-white/[0.06] backdrop-blur-md border border-white/10 shadow-2xl">
            <MsmeBooksLogo variant="dark" size="xl" showTagline />
          </div>
        </div>

        {/* Subtle Progress Track */}
        <div className="w-full max-w-[220px] space-y-2.5">
          <div className="h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#84CC16] via-[#9AE61C] to-emerald-300 transition-all ease-out"
              style={{
                width: isFadingOut ? '100%' : '82%',
                transitionDuration: `${Math.max(400, durationMs - 200)}ms`,
              }}
            />
          </div>

          <div className="flex items-center justify-center gap-2 text-xs font-medium text-slate-200/90">
            <span className="inline-flex gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#84CC16] animate-bounce [animation-delay:-0.25s]" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#84CC16] animate-bounce [animation-delay:-0.1s]" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#84CC16] animate-bounce" />
            </span>
            <span>Preparing your business workspace...</span>
          </div>
        </div>
      </div>
    </div>
  );
};
