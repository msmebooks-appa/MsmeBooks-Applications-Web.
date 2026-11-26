import React from 'react';

interface TemplateCardSkeletonProps {
  viewMode?: 'grid' | 'list';
}

export const TemplateCardSkeleton: React.FC<TemplateCardSkeletonProps> = ({
  viewMode = 'grid',
}) => {
  const pulseBar =
    'bg-gradient-to-r from-slate-200 via-slate-100 to-slate-200 dark:from-slate-800 dark:via-slate-700/80 dark:to-slate-800 animate-pulse animate-shimmer';
  const pulseSoft =
    'bg-gradient-to-r from-slate-100 via-slate-200/80 to-slate-100 dark:from-slate-800/70 dark:via-slate-700/50 dark:to-slate-800/70 animate-pulse animate-shimmer';
  const pulseBlueChip =
    'bg-gradient-to-r from-blue-100/80 via-blue-50 to-blue-100/80 dark:from-blue-950/70 dark:via-blue-900/50 dark:to-blue-950/70 animate-pulse animate-shimmer';

  if (viewMode === 'list') {
    return (
      <div
        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 p-4 flex flex-col sm:flex-row gap-4 items-stretch"
        aria-hidden="true"
      >
        {/* Thumbnail Gradient Placeholder */}
        <div
          className={`w-full sm:w-64 h-44 sm:h-auto min-h-[168px] rounded-xl shrink-0 relative ${pulseBar}`}
        >
          <div className="absolute top-2.5 left-2.5 flex gap-1.5">
            <div className="h-5 w-16 rounded-full bg-white/75 dark:bg-slate-700/80 animate-pulse" />
          </div>

          <div className="absolute top-2.5 right-2.5 flex items-center gap-1">
            <div className="w-7 h-7 rounded-lg bg-white/75 dark:bg-slate-700/80 animate-pulse" />
            <div className="w-7 h-7 rounded-lg bg-white/75 dark:bg-slate-700/80 animate-pulse" />
            <div className="w-7 h-7 rounded-lg bg-white/75 dark:bg-slate-700/80 animate-pulse" />
            <div className="w-7 h-7 rounded-lg bg-white/75 dark:bg-slate-700/80 animate-pulse" />
          </div>
        </div>

        {/* Content Body Placeholder */}
        <div className="flex-1 flex flex-col justify-between min-w-0 py-0.5">
          <div>
            {/* Industry & Metrics Row */}
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className={`h-3.5 w-32 rounded ${pulseBlueChip}`} />
              <div className="flex items-center gap-3">
                <div className={`h-3.5 w-10 rounded ${pulseBar}`} />
                <div className={`h-3.5 w-16 rounded ${pulseSoft}`} />
              </div>
            </div>

            {/* Title & 2-Line Tagline */}
            <div className={`h-4 w-3/4 rounded-md ${pulseBar} mb-2`} />
            <div className="space-y-1.5 mb-3">
              <div className={`h-3 w-full rounded ${pulseSoft}`} />
              <div className={`h-3 w-5/6 rounded ${pulseSoft}`} />
            </div>

            {/* Vendor Avatar + Verified Identity & Tag Chips Row */}
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-2">
                <div className="relative shrink-0">
                  <div className={`w-6 h-6 rounded-full ${pulseBar}`} />
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-300/80 dark:bg-emerald-700/80 ring-2 ring-white dark:ring-slate-900 absolute -bottom-0.5 -right-0.5 animate-pulse" />
                </div>
                <div className="space-y-1">
                  <div className={`h-3 w-28 rounded ${pulseBar}`} />
                  <div className={`h-2 w-16 rounded ${pulseSoft}`} />
                </div>
              </div>

              <div className="flex flex-wrap gap-1">
                <div className={`h-5 w-14 rounded ${pulseBlueChip}`} />
                <div className={`h-5 w-18 rounded ${pulseBlueChip}`} />
                <div className={`h-5 w-16 rounded ${pulseSoft}`} />
              </div>
            </div>

            {/* Live URL Strip Placeholder */}
            <div className={`h-7 w-64 max-w-full rounded-lg ${pulseSoft}`} />
          </div>

          {/* Pricing & Multi-Button Action Footer */}
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1.5">
              <div className={`h-5 w-24 rounded-md ${pulseBar}`} />
              <div className={`h-3 w-36 rounded ${pulseSoft}`} />
            </div>

            <div className="flex items-center flex-wrap gap-2">
              <div className={`h-8 w-20 rounded-lg ${pulseSoft}`} />
              <div className={`h-8 w-20 rounded-lg ${pulseSoft}`} />
              <div className={`h-8 w-22 rounded-lg ${pulseSoft}`} />
              <div className={`h-8 w-24 rounded-lg ${pulseBar}`} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 flex flex-col justify-between overflow-hidden"
      aria-hidden="true"
    >
      {/* Thumbnail Gradient Skeleton */}
      <div className={`relative h-48 sm:h-52 ${pulseBar}`}>
        {/* Top-Left Tier & Status Badges */}
        <div className="absolute top-2.5 left-2.5 flex gap-1.5">
          <div className="h-5 w-18 rounded-full bg-white/75 dark:bg-slate-700/80 animate-pulse" />
          <div className="h-5 w-14 rounded-full bg-white/60 dark:bg-slate-700/60 animate-pulse" />
        </div>

        {/* Top-Right Rating, Compare, Alert & Wishlist Icons */}
        <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
          <div className="h-6 w-12 rounded-lg bg-white/80 dark:bg-slate-700/80 animate-pulse" />
          <div className="h-7 w-7 rounded-lg bg-white/80 dark:bg-slate-700/80 animate-pulse" />
          <div className="h-7 w-7 rounded-lg bg-white/80 dark:bg-slate-700/80 animate-pulse" />
          <div className="h-7 w-7 rounded-lg bg-white/80 dark:bg-slate-700/80 animate-pulse" />
        </div>
      </div>

      {/* Card Body Skeleton */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Industry & Installs Count */}
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className={`h-3.5 w-28 rounded ${pulseBlueChip}`} />
            <div className={`h-3.5 w-20 rounded ${pulseSoft}`} />
          </div>

          {/* Title & 2-Line Description */}
          <div className={`h-4 w-11/12 rounded-md ${pulseBar} mb-2`} />
          <div className="space-y-1.5 mt-1.5">
            <div className={`h-3 w-full rounded ${pulseSoft}`} />
            <div className={`h-3 w-4/5 rounded ${pulseSoft}`} />
          </div>

          {/* Granular Vendor Avatar + Share & Compare Action Row */}
          <div className="mt-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="relative shrink-0">
                <div className={`w-6 h-6 rounded-full ${pulseBar}`} />
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-300/80 dark:bg-emerald-700/80 ring-2 ring-white dark:ring-slate-900 absolute -bottom-0.5 -right-0.5 animate-pulse" />
              </div>
              <div className="space-y-1">
                <div className={`h-3 w-24 rounded ${pulseBar}`} />
                <div className={`h-2 w-14 rounded ${pulseSoft}`} />
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <div className={`w-6 h-6 rounded-md ${pulseSoft}`} />
              <div className={`w-16 h-6 rounded-md ${pulseSoft}`} />
            </div>
          </div>

          {/* Granular Hashtag & Module Chips */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            <div className={`h-5 w-14 rounded ${pulseBlueChip}`} />
            <div className={`h-5 w-16 rounded ${pulseBlueChip}`} />
            <div className={`h-5 w-16 rounded ${pulseSoft}`} />
            <div className={`h-5 w-14 rounded ${pulseSoft}`} />
          </div>

          {/* Live Presentation URL Strip */}
          <div className={`mt-2.5 h-7 w-full rounded-lg ${pulseSoft}`} />

          {/* Quick View & Live Preview Buttons */}
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            <div className={`h-7 rounded-lg ${pulseSoft}`} />
            <div className={`h-7 rounded-lg ${pulseSoft}`} />
          </div>
        </div>

        {/* Pricing & Checkout CTA Footer */}
        <div className="mt-3.5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
          <div className="space-y-1.5">
            <div className={`h-5 w-20 rounded-md ${pulseBar}`} />
            <div className={`h-2.5 w-24 rounded ${pulseSoft}`} />
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div className={`h-8 w-16 rounded-lg ${pulseSoft}`} />
            <div className={`h-8 w-20 rounded-lg ${pulseBar}`} />
          </div>
        </div>
      </div>
    </div>
  );
};
