import React, { useState } from 'react';
import { useMsmeBooks } from '../context/MsmeBooksContext';
import { ModuleIcon } from './ModuleIcon';
import {
  Sparkles, Check, ShoppingBag, ArrowRight, X,
  Trophy, TrendingUp, Zap, Volume2, VolumeX
} from 'lucide-react';

export const RewardToastManager: React.FC = () => {
  const {
    rewardNotification,
    dismissRewardNotification,
    setIsCheckoutOpen
  } = useMsmeBooks();

  const [isMuted, setIsMuted] = useState<boolean>(false);

  if (!rewardNotification) return null;

  return (
    <div
      role="region"
      aria-live="polite"
      aria-label="Cart Notification"
      className="fixed bottom-5 right-4 sm:right-6 z-50 max-w-sm sm:max-w-md w-full transition-all duration-300 pointer-events-auto animate-in slide-in-from-bottom-5 fade-in-90"
    >
      {rewardNotification.type === 'tier-unlocked' ? (
        /* ========================================================
           CELEBRATION: NEW BULK TIER ACHIEVED TOAST
           ======================================================== */
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white border-2 border-lime-400 shadow-2xl shadow-lime-400/20 p-4 sm:p-5">
          {/* Shimmering background accent */}
          <div className="absolute -top-12 -right-12 w-32 h-32 bg-lime-400/20 rounded-full blur-2xl pointer-events-none animate-pulse" />
          <div className="absolute -bottom-8 -left-8 w-28 h-28 bg-blue-600/30 rounded-full blur-xl pointer-events-none" />

          {/* Header Row */}
          <div className="relative flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-lime-400 to-amber-300 text-slate-950 flex items-center justify-center shrink-0 shadow-md shadow-lime-400/30 animate-bounce">
                <Trophy className="w-5 h-5 fill-slate-950" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-lime-400 bg-lime-950/80 px-2 py-0.5 rounded-full border border-lime-500/40">
                    Milestone Unlocked!
                  </span>
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-lime-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-lime-400"></span>
                  </span>
                </div>
                <h4 className="text-sm sm:text-base font-black text-white mt-0.5">
                  {rewardNotification.tierName} Discount Tier
                </h4>
              </div>
            </div>

            <button
              onClick={dismissRewardNotification}
              className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Dismiss Notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Body Content */}
          <div className="relative mt-3 pt-3 border-t border-white/10">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-black text-lime-400 font-mono tracking-tight">
                {rewardNotification.discountPercentage}% OFF
              </span>
              <span className="text-xs text-slate-300 font-medium">
                across {rewardNotification.paidModuleCount ?? rewardNotification.moduleCount} paid add-on modules!
              </span>
            </div>

            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              {rewardNotification.prevDiscountPercentage > 0 ? (
                <>
                  Your discount automatically increased from{' '}
                  <span className="font-bold text-white line-through">
                    {rewardNotification.prevDiscountPercentage}%
                  </span>{' '}
                  to{' '}
                  <span className="font-extrabold text-lime-300">
                    {rewardNotification.discountPercentage}%
                  </span>
                  . Maximum bulk savings applied to your cart!
                </>
              ) : (
                <>
                  You've unlocked your first bundle discount! Automatic bulk savings applied to your cart.
                </>
              )}
            </p>
          </div>

          {/* Action CTAs */}
          <div className="relative mt-4 flex items-center justify-between gap-2">
            <span className="text-[11px] text-lime-300/80 font-semibold flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-lime-400" />
              <span>Bulk tier active</span>
            </span>

            <button
              onClick={() => {
                dismissRewardNotification();
                setIsCheckoutOpen(true);
              }}
              className="px-4 py-2 rounded-xl bg-lime-400 hover:bg-lime-300 text-slate-950 font-black text-xs transition-all shadow-md shadow-lime-400/20 hover:shadow-lime-400/30 flex items-center gap-1.5 cursor-pointer transform hover:-translate-y-0.5"
            >
              <span>View Cart & Savings</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 4.5s Timeout progress bar indicator */}
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/10 overflow-hidden">
            <div className="h-full bg-lime-400 animate-[shrink_4.5s_linear_forwards]" />
          </div>
        </div>
      ) : (
        /* ========================================================
           MICRO-INTERACTION: MODULE ADDED TO CART TOAST
           ======================================================== */
        <div className="relative overflow-hidden rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl p-4 transition-all">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              {/* Module icon with glowing checkmark */}
              <div className="relative w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-lime-400 flex items-center justify-center shrink-0">
                <ModuleIcon name={rewardNotification.moduleIcon} className="w-5 h-5" />
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-lime-400 text-slate-950 flex items-center justify-center shadow-xs">
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </span>
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-blue-700 dark:text-lime-400">
                    Added to Package
                  </span>
                  <span className="text-[11px] font-bold text-slate-400">•</span>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {rewardNotification.moduleCount}{' '}
                    {rewardNotification.moduleCount === 1 ? 'module' : 'modules'} in cart
                  </span>
                </div>
                <h5 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white line-clamp-1">
                  {rewardNotification.moduleName}
                </h5>
              </div>
            </div>

            <button
              onClick={dismissRewardNotification}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Dismiss Notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Milestone Tip or Active Discount */}
          <div className="mt-2.5 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
            {rewardNotification.isFreeModule ? (
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Free core module added (only paid add-ons count for tiers)
              </div>
            ) : rewardNotification.nextTierNeeded && rewardNotification.nextTierDiscount ? (
              <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <TrendingUp className="w-3.5 h-3.5 text-blue-600 dark:text-lime-400 shrink-0" />
                <span className="text-[11px]">
                  Add <strong className="text-slate-900 dark:text-white font-extrabold">{rewardNotification.nextTierNeeded}</strong> more paid add-on{rewardNotification.nextTierNeeded === 1 ? '' : 's'} to unlock{' '}
                  <strong className="text-blue-700 dark:text-lime-400 font-extrabold">
                    {rewardNotification.nextTierDiscount}% OFF
                  </strong>
                  !
                </span>
              </div>
            ) : rewardNotification.discount > 0 ? (
              <div className="flex items-center gap-1.5 text-lime-700 dark:text-lime-400 font-bold text-[11px]">
                <Zap className="w-3.5 h-3.5 fill-current" />
                <span>{rewardNotification.discount}% Bulk Savings Applied</span>
              </div>
            ) : (
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Bundle 2+ paid add-on modules for instant discounts
              </div>
            )}

            <button
              onClick={() => {
                dismissRewardNotification();
                setIsCheckoutOpen(true);
              }}
              className="text-[11px] font-bold text-blue-700 hover:text-blue-800 dark:text-lime-400 dark:hover:text-lime-300 flex items-center gap-1 cursor-pointer hover:underline shrink-0"
            >
              <span>View Cart</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {/* 4.5s Timeout progress bar indicator */}
          <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div className="h-full bg-blue-600 dark:bg-lime-400 animate-[shrink_4.5s_linear_forwards]" />
          </div>
        </div>
      )}
    </div>
  );
};
