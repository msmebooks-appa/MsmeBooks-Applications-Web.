import React, { useState, useRef, useEffect } from 'react';
import {
  useMsmeBooks,
  LOYALTY_REWARD_TIERS,
  POINTS_PER_PAID_MODULE,
  POINTS_PER_CORE_MODULE,
  getLoyaltyStatusTier
} from '../context/MsmeBooksContext';
import {
  Award,
  Sparkles,
  Check,
  Gift,
  ArrowUpRight,
  RotateCcw,
  History,
  ShoppingBag,
  ChevronDown,
  ChevronUp,
  X
} from 'lucide-react';

interface LoyaltyPointsTrackerProps {
  variant?: 'navbar' | 'mobile';
  onNavigate?: () => void;
}

export const LoyaltyPointsTracker: React.FC<LoyaltyPointsTrackerProps> = ({
  variant = 'navbar',
  onNavigate
}) => {
  const {
    loyaltyBalance,
    loyaltyLifetimeEarned,
    loyaltyHistory,
    activeLoyaltyVoucher,
    redeemLoyaltyTier,
    cancelActiveLoyaltyVoucher,
    selectedModuleIds,
    setIsCheckoutOpen
  } = useMsmeBooks();

  const [isOpen, setIsOpen] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const statusTier = getLoyaltyStatusTier(loyaltyLifetimeEarned);

  useEffect(() => {
    if (!isOpen || variant !== 'navbar') return;

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, variant]);

  const handleRedeem = (tierId: string) => {
    const res = redeemLoyaltyTier(tierId);
    setStatusFeedback({ ok: res.success, text: res.message });
    setTimeout(() => setStatusFeedback(null), 3500);
  };

  const handleRefundActive = () => {
    cancelActiveLoyaltyVoucher();
    setStatusFeedback({ ok: true, text: 'Unused reward cancelled and points refunded to balance.' });
    setTimeout(() => setStatusFeedback(null), 3200);
  };

  const handleGoToMarketplace = () => {
    setIsOpen(false);
    if (onNavigate) onNavigate();
    const el = document.getElementById('marketplace');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleOpenCheckout = () => {
    setIsOpen(false);
    if (onNavigate) onNavigate();
    setIsCheckoutOpen(true);
  };

  const effectiveSpendableWithRefund =
    loyaltyBalance + (activeLoyaltyVoucher ? activeLoyaltyVoucher.pointsSpent : 0);

  if (variant === 'mobile') {
    return (
      <div className="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/30 p-3 space-y-2.5">
        <button
          type="button"
          onClick={() => setIsOpen(prev => !prev)}
          className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                <span className="tabular-nums">{loyaltyBalance.toLocaleString()} pts</span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-200/80 dark:bg-amber-900/70 text-amber-900 dark:text-amber-200">
                  {statusTier.name}
                </span>
              </div>
              <div className="text-[10.5px] text-slate-600 dark:text-slate-300">
                {activeLoyaltyVoucher
                  ? `Active Reward: -${activeLoyaltyVoucher.discountPercentage}% Add-On Discount`
                  : 'Redeem points for Add-On discounts'}
              </div>
            </div>
          </div>
          {isOpen ? (
            <ChevronUp className="w-4 h-4 text-slate-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-500" />
          )}
        </button>

        {isOpen && (
          <div className="pt-2 border-t border-amber-200/80 dark:border-amber-800/50 space-y-2.5">
            {activeLoyaltyVoucher && (
              <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-700 flex items-center justify-between gap-2">
                <div className="text-[11px] font-bold text-emerald-900 dark:text-emerald-200">
                  -{activeLoyaltyVoucher.discountPercentage}% Active ({activeLoyaltyVoucher.code})
                </div>
                <button
                  type="button"
                  onClick={handleRefundActive}
                  className="text-[10px] font-bold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                >
                  Refund {activeLoyaltyVoucher.pointsSpent} pts
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 gap-1.5">
              {LOYALTY_REWARD_TIERS.map(tier => {
                const isActiveTier = activeLoyaltyVoucher?.tierId === tier.id;
                const canAfford = effectiveSpendableWithRefund >= tier.pointsCost;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    disabled={!canAfford || isActiveTier}
                    onClick={() => handleRedeem(tier.id)}
                    className={`p-2 rounded-lg border text-left transition-all ${
                      isActiveTier
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : canAfford
                        ? 'bg-white dark:bg-slate-900 border-amber-300 dark:border-amber-700 hover:border-blue-600 cursor-pointer'
                        : 'bg-slate-100 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 opacity-60 cursor-not-allowed'
                    }`}
                  >
                    <div className="text-[11px] font-black">
                      {tier.discountPercentage}% OFF
                    </div>
                    <div className="text-[10px] font-mono tabular-nums opacity-85">
                      {isActiveTier ? 'Applied' : `${tier.pointsCost} pts`}
                    </div>
                  </button>
                );
              })}
            </div>

            {statusFeedback && (
              <div
                className={`text-[10.5px] font-semibold px-2 py-1 rounded ${
                  statusFeedback.ok
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                }`}
              >
                {statusFeedback.text}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative hidden sm:block">
      <button
        type="button"
        onClick={() => setIsOpen(prev => !prev)}
        aria-expanded={isOpen}
        aria-label="Open Loyalty Points Tracker & Rewards"
        title={`Loyalty Points: ${loyaltyBalance.toLocaleString()} pts (${statusTier.name} Tier)`}
        className={`relative inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer shrink-0 ${
          activeLoyaltyVoucher
            ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-400 dark:border-emerald-600 text-emerald-900 dark:text-emerald-200 shadow-2xs'
            : isOpen
            ? 'bg-amber-50 dark:bg-amber-950/60 border-amber-400 dark:border-amber-600 text-amber-950 dark:text-amber-200'
            : 'bg-white dark:bg-slate-850 hover:bg-amber-50/70 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100'
        }`}
      >
        <Award
          className={`w-4 h-4 shrink-0 ${
            activeLoyaltyVoucher ? 'text-emerald-600 dark:text-lime-400' : 'text-amber-500'
          }`}
        />
        <span className="font-mono tabular-nums">{loyaltyBalance.toLocaleString()}</span>
        <span className="hidden xl:inline text-[10.5px] font-semibold text-slate-500 dark:text-slate-400">
          pts
        </span>
        {activeLoyaltyVoucher && (
          <span className="px-1.5 py-0.5 rounded-md bg-emerald-600 text-white text-[9.5px] font-black tracking-tight tabular-nums">
            -{activeLoyaltyVoucher.discountPercentage}%
          </span>
        )}
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label="Loyalty Points & Marketplace Rewards"
          className="absolute right-0 top-full mt-2.5 w-[calc(100vw-1.5rem)] max-w-[360px] sm:w-[400px] sm:max-w-[400px] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl z-50 overflow-hidden"
        >
          {/* Header Banner */}
          <div className="bg-slate-900 dark:bg-slate-950 text-white p-4 border-b border-slate-800">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                      Loyalty Points
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] font-bold text-lime-400 border border-slate-700">
                      {statusTier.name} Tier
                    </span>
                  </div>
                  <div className="text-2xl font-black font-mono tabular-nums text-white leading-tight mt-0.5">
                    {loyaltyBalance.toLocaleString()}{' '}
                    <span className="text-xs font-semibold text-slate-400">pts available</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close loyalty panel"
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Tier Progress */}
            <div className="mt-3 space-y-1">
              <div className="flex items-center justify-between text-[10.5px] text-slate-300">
                <span>
                  Lifetime Earned:{' '}
                  <strong className="font-mono text-white tabular-nums">
                    {loyaltyLifetimeEarned.toLocaleString()} pts
                  </strong>
                </span>
                {statusTier.nextTierName && statusTier.nextTierThreshold && (
                  <span className="text-amber-300 font-semibold">
                    {(statusTier.nextTierThreshold - loyaltyLifetimeEarned).toLocaleString()} pts to{' '}
                    {statusTier.nextTierName}
                  </span>
                )}
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-400 to-lime-400 rounded-full transition-all duration-300"
                  style={{ width: `${statusTier.progressPercent}%` }}
                />
              </div>
              <p className="text-[10px] text-slate-400 pt-0.5">
                Earn <strong className="text-lime-400">+{POINTS_PER_PAID_MODULE} pts</strong> per paid
                add-on &amp; <strong className="text-slate-200">+{POINTS_PER_CORE_MODULE} pts</strong>{' '}
                per core module purchased.
              </p>
            </div>
          </div>

          <div className="p-4 space-y-4 max-h-[72vh] overflow-y-auto">
            {/* Active Redeemed Voucher Banner */}
            {activeLoyaltyVoucher && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-700 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-900 dark:text-emerald-200">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-lime-400 shrink-0" />
                    <span>{activeLoyaltyVoucher.label} Active</span>
                  </div>
                  <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-700 text-emerald-800 dark:text-emerald-300">
                    {activeLoyaltyVoucher.code}
                  </span>
                </div>
                <p className="text-[11px] text-emerald-800 dark:text-emerald-300 leading-snug">
                  Extra <strong>-{activeLoyaltyVoucher.discountPercentage}%</strong> discount is
                  currently applied across Add-On Marketplace pricing and checkout totals.
                </p>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={selectedModuleIds.length > 0 ? handleOpenCheckout : handleGoToMarketplace}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold cursor-pointer transition-colors"
                  >
                    {selectedModuleIds.length > 0 ? (
                      <>
                        <ShoppingBag className="w-3 h-3" />
                        <span>Use at Checkout</span>
                      </>
                    ) : (
                      <>
                        <span>Browse Add-Ons</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleRefundActive}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 dark:text-rose-400 hover:underline cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Refund {activeLoyaltyVoucher.pointsSpent} pts</span>
                  </button>
                </div>
              </div>
            )}

            {/* Status Feedback Toast */}
            {statusFeedback && (
              <div
                className={`px-3 py-2 rounded-xl text-[11px] font-semibold border ${
                  statusFeedback.ok
                    ? 'bg-lime-50 dark:bg-lime-950/40 text-lime-900 dark:text-lime-300 border-lime-300 dark:border-lime-700'
                    : 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-700'
                }`}
              >
                {statusFeedback.text}
              </div>
            )}

            {/* Redeem Points Section */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                  <Gift className="w-3.5 h-3.5 text-blue-700 dark:text-lime-400" />
                  <span>Redeem for Add-On Discounts</span>
                </h4>
                <button
                  type="button"
                  onClick={handleGoToMarketplace}
                  className="text-[10.5px] font-bold text-blue-700 dark:text-lime-400 hover:underline flex items-center gap-0.5 cursor-pointer"
                >
                  <span>Marketplace</span>
                  <ArrowUpRight className="w-3 h-3" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {LOYALTY_REWARD_TIERS.map(tier => {
                  const isActiveTier = activeLoyaltyVoucher?.tierId === tier.id;
                  const canAfford = effectiveSpendableWithRefund >= tier.pointsCost;
                  const missingPts = Math.max(0, tier.pointsCost - effectiveSpendableWithRefund);

                  return (
                    <button
                      key={tier.id}
                      type="button"
                      disabled={!canAfford || isActiveTier}
                      onClick={() => handleRedeem(tier.id)}
                      className={`p-2.5 rounded-xl border text-left transition-all ${
                        isActiveTier
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                          : canAfford
                          ? 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-blue-600 dark:hover:border-lime-400 cursor-pointer'
                          : 'bg-slate-50/60 dark:bg-slate-800/40 border-slate-200/70 dark:border-slate-800 opacity-60 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className={`text-xs font-black ${
                            isActiveTier ? 'text-white' : 'text-blue-900 dark:text-white'
                          }`}
                        >
                          {tier.discountPercentage}% OFF
                        </span>
                        <span
                          className={`font-mono text-[10px] font-bold tabular-nums px-1.5 py-0.5 rounded ${
                            isActiveTier
                              ? 'bg-emerald-800 text-lime-300'
                              : canAfford
                              ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-900 dark:text-amber-300'
                              : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {tier.pointsCost} pts
                        </span>
                      </div>
                      <div
                        className={`text-[10px] mt-1 font-semibold flex items-center gap-1 ${
                          isActiveTier
                            ? 'text-emerald-100'
                            : canAfford
                            ? 'text-blue-700 dark:text-lime-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {isActiveTier ? (
                          <>
                            <Check className="w-3 h-3" />
                            <span>Active Now</span>
                          </>
                        ) : canAfford ? (
                          <span>Redeem &amp; Apply →</span>
                        ) : (
                          <span>Need {missingPts} more pts</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Recent Points Activity Log */}
            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                  <span>Recent Points Activity</span>
                </h4>
                <span className="text-[10px] text-slate-400 font-medium">
                  {loyaltyHistory.length} records
                </span>
              </div>

              {loyaltyHistory.length === 0 ? (
                <p className="text-[11px] text-slate-500 dark:text-slate-400 py-2">
                  Purchase any module bundle to start earning loyalty points automatically.
                </p>
              ) : (
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-0.5">
                  {loyaltyHistory.slice(0, 8).map(item => (
                    <div
                      key={item.id}
                      className="flex items-start justify-between gap-2 p-2 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-slate-800 text-[11px]"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                          {item.description}
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-mono">
                          {item.orderNumber && <span>{item.orderNumber}</span>}
                          {item.orderNumber && <span>·</span>}
                          <span>{item.createdAt}</span>
                        </div>
                      </div>
                      <span
                        className={`font-mono font-extrabold tabular-nums shrink-0 ${
                          item.type === 'redeemed'
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-emerald-600 dark:text-lime-400'
                        }`}
                      >
                        {item.type === 'redeemed' ? '-' : '+'}
                        {item.points.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
