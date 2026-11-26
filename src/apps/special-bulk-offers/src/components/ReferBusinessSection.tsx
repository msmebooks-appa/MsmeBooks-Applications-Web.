import React, { useState } from 'react';
import { useMsmeBooks } from '../context/MsmeBooksContext';
import { formatCurrency } from '../utils/pricingEngine';
import {
  Gift, Share2, Copy, Check, Sparkles,
  Users, MessageSquare, Mail, ArrowRight,
  ShieldCheck, Coins, Award, ExternalLink,
  Percent, CheckCircle2
} from 'lucide-react';

export const ReferBusinessSection: React.FC = () => {
  const { selectedCurrency, applyCoupon, setIsCheckoutOpen } = useMsmeBooks();

  const [businessName, setBusinessName] = useState('Apex Retail Mart');
  const [referrerEmail, setReferrerEmail] = useState('manager@apexmart.ng');
  const [rewardType, setRewardType] = useState<'discount' | 'credit'>('discount');
  const [copied, setCopied] = useState(false);
  const [appliedNotice, setAppliedNotice] = useState(false);

  // Generate unique clean referral code based on input
  const cleanPrefix = (businessName.trim() || 'BUSINESS')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 8);
  const referralCode = `MB-REF-${cleanPrefix || 'PARTNER'}-PRO`;
  const referralUrl = `https://www.msmebooks.org/offer?ref=${referralCode}`;

  const bonusDiscountValue = 10; // 10% additional discount
  const bonusCreditAmountNGN = 15000; // 15,000 NGN equivalent
  const convertedCredit = Math.round(bonusCreditAmountNGN / (selectedCurrency.exchangeRateToNGN || 1));

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(referralUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      // Fallback
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    }
  };

  const whatsappMessage = encodeURIComponent(
    `Hello! We manage our accounting, Point of Sale, and stock inventory with MsmeBooks. If your business is looking to upgrade, you can unlock up to 40% bulk discounts plus an extra ${bonusDiscountValue}% partner bonus when you sign up using our referral link:\n${referralUrl}`
  );

  const emailSubject = encodeURIComponent(
    `Exclusive Discount Invitation: MsmeBooks Multi-Branch Business Software`
  );
  const emailBody = encodeURIComponent(
    `Hi there,\n\nWe recommend MsmeBooks for automated retail, accounting, and inventory management.\n\nBy using our official business referral link below, you receive an extra ${bonusDiscountValue}% welcome discount on any special bulk module package:\n${referralUrl}\n\nReferral Code: ${referralCode}\n\nBest regards,\n${businessName || 'Your Business Partner'}`
  );

  const handleTestInCart = () => {
    // Apply standard welcome coupon
    applyCoupon('SCALEUP');
    setAppliedNotice(true);
    setTimeout(() => {
      setAppliedNotice(false);
      setIsCheckoutOpen(true);
    }, 1200);
  };

  return (
    <section
      id="refer-business"
      className="py-16 bg-slate-900 dark:bg-slate-950 text-white border-t border-slate-800 relative overflow-hidden transition-colors duration-200"
    >
      {/* Subtle background glow effect */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-lime-400/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-lime-400/10 border border-lime-400/30 text-lime-400 text-xs font-bold uppercase tracking-wider mb-3">
            <Gift className="w-3.5 h-3.5" />
            <span>MsmeBooks Community Referral Program</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Refer a Business & Save on Your Next Module
          </h2>

          <p className="mt-3 text-sm sm:text-base text-slate-300 dark:text-slate-400 leading-relaxed">
            Know a colleague, supplier, retailer, or pharmacy expanding operations? Generate your personalized referral link below.
            They get an <span className="text-lime-400 font-bold">extra 10% welcome bonus</span>, and you earn <span className="text-lime-400 font-bold">{formatCurrency(convertedCredit, selectedCurrency)} account credit</span> or 15% discount on your next add-on module purchase.
          </p>
        </div>

        {/* Interactive Referral Card */}
        <div className="bg-slate-850 dark:bg-slate-900 rounded-2xl border border-slate-700/80 dark:border-slate-800 shadow-2xl p-6 sm:p-8 lg:p-10 mb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Left: Input Form to Customize Referral Link */}
            <div className="lg:col-span-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-lime-400" />
                  <span>Your Referral Link Generator</span>
                </h3>
                <span className="text-[11px] font-semibold text-lime-400 bg-lime-400/10 px-2 py-0.5 rounded-md border border-lime-400/20">
                  Instant Link
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Your Business or Trade Name
                </label>
                <input
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. Apex Supermarket Ltd"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-950 border border-slate-700 dark:border-slate-800 text-white text-xs sm:text-sm focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-medium"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    Your Registered Work Email
                  </label>
                  <input
                    type="email"
                    value={referrerEmail}
                    onChange={(e) => setReferrerEmail(e.target.value)}
                    placeholder="billing@yourcompany.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-950 border border-slate-700 dark:border-slate-800 text-white text-xs focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    Preferred Reward Benefit
                  </label>
                  <select
                    value={rewardType}
                    onChange={(e) => setRewardType(e.target.value as 'discount' | 'credit')}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-950 border border-slate-700 dark:border-slate-800 text-white text-xs focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-medium"
                  >
                    <option value="discount">15% Off Next Module Purchase</option>
                    <option value="credit">{formatCurrency(convertedCredit, selectedCurrency)} Subscription Credit</option>
                  </select>
                </div>
              </div>

              {/* Generated Link Display Box */}
              <div className="pt-2">
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Generated Unique Referral URL
                </label>
                <div className="flex items-center gap-2 bg-slate-900 dark:bg-slate-950 border border-slate-700 dark:border-slate-800 rounded-xl p-1.5 pl-3">
                  <div className="flex-1 truncate font-mono text-xs text-lime-300 select-all">
                    {referralUrl}
                  </div>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shrink-0 ${
                      copied
                        ? 'bg-lime-400 text-slate-950 font-black shadow-xs'
                        : 'bg-blue-600 hover:bg-blue-500 text-white'
                    }`}
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Quick Share Buttons */}
              <div className="pt-1 flex flex-wrap items-center gap-2.5">
                <a
                  href={`https://wa.me/?text=${whatsappMessage}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-w-[140px] py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-2xs"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Share on WhatsApp</span>
                </a>

                <a
                  href={`mailto:?subject=${emailSubject}&body=${emailBody}`}
                  className="flex-1 min-w-[140px] py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-750 border border-slate-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Mail className="w-4 h-4" />
                  <span>Email Invitation</span>
                </a>

                <button
                  type="button"
                  onClick={handleTestInCart}
                  className="py-2.5 px-3 rounded-xl bg-blue-900/60 hover:bg-blue-800 border border-blue-600/60 text-blue-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  title="Test referral coupon activation in checkout"
                >
                  <Percent className="w-3.5 h-3.5 text-lime-400" />
                  <span>Try In Checkout</span>
                </button>
              </div>

              {appliedNotice && (
                <div className="p-2.5 rounded-lg bg-lime-400/20 border border-lime-400/40 text-lime-300 text-xs font-semibold flex items-center gap-2 animate-fade-in">
                  <CheckCircle2 className="w-4 h-4 text-lime-400 shrink-0" />
                  <span>Referral partner discount applied! Opening cart...</span>
                </div>
              )}
            </div>

            {/* Right: Partner Benefit Overview & Milestones */}
            <div className="lg:col-span-6 bg-slate-900/90 dark:bg-slate-950/80 rounded-xl p-5 sm:p-6 border border-slate-700/80 dark:border-slate-800 flex flex-col justify-between space-y-5">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Dual-Sided Referral Benefits
                  </span>
                  <span className="text-[10px] font-bold text-lime-400 uppercase tracking-wider bg-lime-400/10 px-2 py-0.5 rounded border border-lime-400/30">
                    Active Promotion
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                  {/* For your friend */}
                  <div className="p-3.5 rounded-xl bg-blue-950/70 border border-blue-800/80 text-left">
                    <div className="w-8 h-8 rounded-lg bg-blue-900/80 text-lime-400 flex items-center justify-center font-bold text-xs mb-2">
                      <Users className="w-4 h-4" />
                    </div>
                    <div className="text-xs font-bold text-white">For Referred Business</div>
                    <div className="text-xl font-black text-lime-400 font-mono mt-0.5">+10% OFF</div>
                    <div className="text-[11px] text-blue-200 mt-1 leading-snug">
                      Stacks on top of standard bulk package discounts (up to 55% combined savings).
                    </div>
                  </div>

                  {/* For you */}
                  <div className="p-3.5 rounded-xl bg-lime-950/40 border border-lime-800/60 text-left">
                    <div className="w-8 h-8 rounded-lg bg-lime-900/50 text-lime-400 flex items-center justify-center font-bold text-xs mb-2">
                      <Coins className="w-4 h-4" />
                    </div>
                    <div className="text-xs font-bold text-white">For Your Business</div>
                    <div className="text-xl font-black text-lime-400 font-mono mt-0.5">
                      {rewardType === 'discount' ? '15% OFF' : formatCurrency(convertedCredit, selectedCurrency)}
                    </div>
                    <div className="text-[11px] text-slate-300 mt-1 leading-snug">
                      Automatic credit applied on your next module upgrade or subscription invoice.
                    </div>
                  </div>
                </div>

                {/* Milestone Progression */}
                <div className="space-y-2 pt-2 border-t border-slate-800">
                  <div className="text-xs font-bold text-slate-300 mb-2 flex items-center justify-between">
                    <span>Referral Milestones & Bonus Scale</span>
                    <span className="text-[10px] text-slate-400">Automatic Ledger Rewards</span>
                  </div>

                  <div className="p-2.5 rounded-lg bg-slate-850 dark:bg-slate-900 border border-slate-800 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-blue-600/30 text-blue-400 flex items-center justify-center font-bold text-[10px]">
                        1
                      </span>
                      <span className="text-slate-300">1 Business Referral</span>
                    </div>
                    <span className="font-bold text-lime-400">15% Discount on Next Add-On</span>
                  </div>

                  <div className="p-2.5 rounded-lg bg-slate-850 dark:bg-slate-900 border border-slate-800 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-lime-500/30 text-lime-400 flex items-center justify-center font-bold text-[10px]">
                        3
                      </span>
                      <span className="text-slate-300">3 Business Referrals</span>
                    </div>
                    <span className="font-bold text-lime-400">Free Module for 6 Months</span>
                  </div>

                  <div className="p-2.5 rounded-lg bg-slate-850 dark:bg-slate-900 border border-slate-800 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-amber-500/30 text-amber-400 flex items-center justify-center font-bold text-[10px]">
                        5+
                      </span>
                      <span className="text-slate-300">5+ Business Referrals</span>
                    </div>
                    <span className="font-bold text-amber-300 flex items-center gap-1">
                      <Award className="w-3.5 h-3.5 text-amber-400" />
                      <span>Enterprise Partner Tier</span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-[11px] text-slate-400 flex items-center gap-2 pt-2 border-t border-slate-800">
                <ShieldCheck className="w-4 h-4 text-lime-400 shrink-0" />
                <span>Trackable via official referral code. Credits never expire and apply to any MsmeBooks module.</span>
              </div>
            </div>

          </div>
        </div>

        {/* 3 Step Walkthrough Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          <div className="p-5 rounded-xl bg-slate-850/60 dark:bg-slate-900/60 border border-slate-800">
            <div className="text-lime-400 font-mono text-xs font-bold mb-1">STEP 01</div>
            <h4 className="text-sm font-bold text-white mb-1">Generate & Share Your Link</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Copy your unique link or send a direct WhatsApp invite to fellow business owners, suppliers, or retail partners.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-slate-850/60 dark:bg-slate-900/60 border border-slate-800">
            <div className="text-lime-400 font-mono text-xs font-bold mb-1">STEP 02</div>
            <h4 className="text-sm font-bold text-white mb-1">They Activate Their Bulk Package</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              When they sign up with your code, their invoice receives an immediate extra 10% welcome partner discount.
            </p>
          </div>

          <div className="p-5 rounded-xl bg-slate-850/60 dark:bg-slate-900/60 border border-slate-800">
            <div className="text-lime-400 font-mono text-xs font-bold mb-1">STEP 03</div>
            <h4 className="text-sm font-bold text-white mb-1">Receive Instant Purchase Credits</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Your MsmeBooks account is credited with a 15% discount voucher or {formatCurrency(convertedCredit, selectedCurrency)} cash credit for your next module!
            </p>
          </div>
        </div>

      </div>
    </section>
  );
};
