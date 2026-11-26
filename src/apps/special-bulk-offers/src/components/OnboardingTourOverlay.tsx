import React, { useEffect, useState } from 'react';
import { X, Compass, ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useMsmeBooks } from '../context/MsmeBooksContext';

interface TourStep {
  title: string;
  description: string;
  targetId: string;
  badge: string;
}

const TOUR_STEPS: TourStep[] = [
  {
    badge: 'Step 1 of 6 • Catalog',
    title: 'Explore 400+ Modular ERP Capabilities',
    description:
      'Browse Accounting, POS, Tax Compliance, Security, Messaging & Industry add-ons. Every card supports instant details, QR docs, and dependency graphs.',
    targetId: 'marketplace',
  },
  {
    badge: 'Step 2 of 6 • Discovery',
    title: 'Predictive Search, Price Slider & Wishlist',
    description:
      'Type any pain point like "VAT audit" or "barcode", narrow down by max monthly price, or bookmark favorite modules into your Saved Wishlist.',
    targetId: 'marketplace-toolbar',
  },
  {
    badge: 'Step 3 of 6 • Speed Tools',
    title: 'Quick Buy, Bulk Select & Category Top-3',
    description:
      'Toggle Quick Buy for 1-click checkout, check 2+ cards to unlock the Bulk Actions bar (Compare up to 8 modules or Export Quote), or click Quick Add Top 3 in a category.',
    targetId: 'marketplace-toolbar',
  },
  {
    badge: 'Step 4 of 6 • Package Studio',
    title: 'Interactive Package Builder & Drag-and-Drop',
    description:
      'Customize seats, branches, and warehouses. Drag any marketplace card directly into the builder dropzone or click Auto-Bundle for an instant stack.',
    targetId: 'package-builder',
  },
  {
    badge: 'Step 5 of 6 • Coverage Radar',
    title: 'Live Operational Coverage Visualization',
    description:
      'Monitor how balanced your stack is across Finance, Operations, Sales & CRM, Inventory, Marketing, and Security—plus batch-remove items cleanly.',
    targetId: 'package-builder-radar',
  },
  {
    badge: 'Step 6 of 6 • Checkout & Support',
    title: 'Automated Discounts & Guided Checkout',
    description:
      'Every extra module increases your bulk discount up to 40%. Export branded executive PDF quotes or proceed straight to multi-currency checkout.',
    targetId: 'package-builder-checkout',
  },
];

export const OnboardingTourOverlay: React.FC = () => {
  const { isOnboardingTourActive, setIsOnboardingTourActive } = useMsmeBooks();
  const [stepIndex, setStepIndex] = useState(0);

  const currentStep = TOUR_STEPS[stepIndex];

  useEffect(() => {
    if (!isOnboardingTourActive) {
      setStepIndex(0);
      return;
    }
    const target =
      document.getElementById(currentStep.targetId) ||
      document.getElementById('marketplace') ||
      document.getElementById('package-builder');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [isOnboardingTourActive, stepIndex, currentStep.targetId]);

  if (!isOnboardingTourActive) return null;

  const isLast = stepIndex === TOUR_STEPS.length - 1;

  return (
    <div
      className="fixed bottom-5 right-5 z-[85] w-[calc(100%-2.5rem)] max-w-md rounded-2xl bg-slate-900 text-white border border-blue-500/40 shadow-2xl p-5 animate-fade-in"
      role="dialog"
      aria-label="Interactive Marketplace Guided Tour"
    >
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-blue-600/30 border border-blue-500/40 text-[11px] font-black text-lime-300">
          <Compass className="w-3.5 h-3.5" />
          {currentStep.badge}
        </div>
        <button
          type="button"
          onClick={() => setIsOnboardingTourActive(false)}
          aria-label="Close guided tour"
          className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <h4 className="text-base font-black tracking-tight">{currentStep.title}</h4>
      <p className="text-xs text-slate-300 leading-relaxed mt-1.5">{currentStep.description}</p>

      {/* Progress dots */}
      <div className="flex items-center gap-1.5 my-4">
        {TOUR_STEPS.map((_, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setStepIndex(idx)}
            aria-label={`Go to tour step ${idx + 1}`}
            className={`h-1.5 rounded-full transition-all ${
              idx === stepIndex ? 'w-6 bg-lime-400' : 'w-2 bg-slate-700 hover:bg-slate-500'
            }`}
          />
        ))}
      </div>

      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          disabled={stepIndex === 0}
          onClick={() => setStepIndex((prev) => Math.max(0, prev - 1))}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-700 text-xs font-bold text-slate-200 hover:bg-slate-800 disabled:opacity-40"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back
        </button>

        {isLast ? (
          <button
            type="button"
            onClick={() => setIsOnboardingTourActive(false)}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-lime-400 hover:bg-lime-300 text-slate-950 text-xs font-black"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            Finish Tour
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setStepIndex((prev) => Math.min(TOUR_STEPS.length - 1, prev + 1))}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black"
          >
            Next
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
