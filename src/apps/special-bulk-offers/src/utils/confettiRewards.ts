import confetti from 'canvas-confetti';
import { BulkDiscountTier } from '../types';

// Brand colors matching MsmeBooks design system:
// Electric Lime, Tech Blue, Sky Cyan, Bright Amber/Gold, Emerald
const BRAND_CONFETTI_COLORS = ['#84cc16', '#a3e635', '#1d4ed8', '#3b82f6', '#06b6d4', '#f59e0b', '#10b981'];

/**
 * Fires a subtle, localized micro-confetti burst when a single module is added.
 * Lightweight (18-24 particles) with quick gravity to feel responsive and delightful without covering the screen.
 */
export function fireCartAddConfetti(origin?: { x: number; y: number }): void {
  try {
    let targetOrigin = { x: 0.5, y: 0.7 };

    if (origin && typeof window !== 'undefined') {
      const clampedX = Math.max(0.1, Math.min(0.9, origin.x / window.innerWidth));
      const clampedY = Math.max(0.1, Math.min(0.9, origin.y / window.innerHeight));
      targetOrigin = { x: clampedX, y: clampedY };
    }

    confetti({
      particleCount: 22,
      spread: 50,
      startVelocity: 24,
      ticks: 110,
      gravity: 1.15,
      scalar: 0.75,
      origin: targetOrigin,
      colors: BRAND_CONFETTI_COLORS,
      disableForReducedMotion: true
    });
  } catch {
    // Graceful fallback if canvas is not supported
  }
}

/**
 * Fires an energetic, celebratory confetti fanfare when a user achieves a NEW bulk discount tier!
 * Fires dual cannons from bottom-left and bottom-right + a center burst.
 */
export function fireTierUnlockedConfetti(): void {
  try {
    // Cannon Left
    confetti({
      particleCount: 36,
      angle: 60,
      spread: 55,
      startVelocity: 42,
      origin: { x: 0.15, y: 0.75 },
      colors: BRAND_CONFETTI_COLORS,
      ticks: 180,
      gravity: 0.95,
      scalar: 0.85,
      disableForReducedMotion: true
    });

    // Cannon Right
    confetti({
      particleCount: 36,
      angle: 120,
      spread: 55,
      startVelocity: 42,
      origin: { x: 0.85, y: 0.75 },
      colors: BRAND_CONFETTI_COLORS,
      ticks: 180,
      gravity: 0.95,
      scalar: 0.85,
      disableForReducedMotion: true
    });

    // Center star burst after small delay
    setTimeout(() => {
      try {
        confetti({
          particleCount: 45,
          spread: 80,
          startVelocity: 30,
          origin: { x: 0.5, y: 0.45 },
          colors: ['#84cc16', '#f59e0b', '#ffffff', '#3b82f6'],
          ticks: 160,
          gravity: 0.9,
          scalar: 0.9,
          shapes: ['circle'],
          disableForReducedMotion: true
        });
      } catch {
        // ignore
      }
    }, 180);
  } catch {
    // Graceful fallback
  }
}

/**
 * Self-contained Web Audio API synthesizer for delightful micro-sound feedback.
 * No external mp3 files or network requests needed.
 */
let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  try {
    if (typeof window === 'undefined') return null;
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  } catch {
    return null;
  }
}

export function playMicroSound(type: 'pop' | 'fanfare'): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    if (type === 'pop') {
      // Gentle soft warm chime (620Hz -> 840Hz)
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(840, now + 0.08);

      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.13);
    } else if (type === 'fanfare') {
      // Cheerful ascending major triad chord (C5 523Hz -> E5 659Hz -> G5 784Hz -> C6 1046Hz)
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const noteTime = now + idx * 0.065;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, noteTime);

        gain.gain.setValueAtTime(0.05, noteTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, noteTime + 0.22);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(noteTime);
        osc.stop(noteTime + 0.24);
      });
    }
  } catch {
    // Ignore audio permission or playback errors
  }
}
