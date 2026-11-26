import React, { useState } from 'react';
import { Star, ShieldCheck, ThumbsUp, Send, UserCheck, MessageSquare, AlertCircle, CheckCircle2 } from 'lucide-react';
import { AppReview, MarketplaceApp, WorkspaceProfile } from '../types/marketplace';
import { useLanguage } from '../context/LanguageContext';

interface AppReviewsTabProps {
  app: MarketplaceApp;
  isInstalled: boolean;
  workspace: WorkspaceProfile;
  reviews: AppReview[];
  onAddReview: (review: Omit<AppReview, 'id' | 'createdAt' | 'helpfulCount'>) => void;
  onHelpfulVote: (reviewId: string) => void;
}

export const AppReviewsTab: React.FC<AppReviewsTabProps> = ({
  app,
  isInstalled,
  workspace,
  reviews,
  onAddReview,
  onHelpfulVote,
}) => {
  const { t } = useLanguage();
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [authorName, setAuthorName] = useState('Workspace Administrator');
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [votedIds, setVotedIds] = useState<Set<string>>(new Set());

  // Filter reviews for this specific app
  const appReviews = reviews.filter((r) => r.appId === app.id);

  // Compute average rating and distribution
  const totalReviews = appReviews.length;
  const averageRating =
    totalReviews > 0
      ? (appReviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews).toFixed(1)
      : (app.rating || 4.8).toFixed(1);

  const starCounts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  appReviews.forEach((r) => {
    if (starCounts[r.rating] !== undefined) {
      starCounts[r.rating]++;
    }
  });

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !comment.trim()) return;

    onAddReview({
      appId: app.id,
      authorName: authorName.trim() || `${workspace.companyName} Lead`,
      authorCompany: workspace.companyName,
      authorPlan: workspace.plan,
      rating,
      title: title.trim(),
      comment: comment.trim(),
      isVerifiedTenant: true,
    });

    setTitle('');
    setComment('');
    setRating(5);
    setSubmittedSuccess(true);
    setTimeout(() => {
      setSubmittedSuccess(false);
    }, 4000);
  };

  const handleHelpfulClick = (reviewId: string) => {
    if (votedIds.has(reviewId)) return;
    setVotedIds((prev) => new Set([...prev, reviewId]));
    onHelpfulVote(reviewId);
  };

  return (
    <div className="space-y-6">
      {/* Rating Overview Summary Header */}
      <div className="p-4 sm:p-5 bg-slate-50 dark:bg-[#0F1B33] rounded-2xl border border-slate-200/80 dark:border-slate-800 flex flex-col md:flex-row items-center gap-6">
        {/* Big Score Card */}
        <div className="text-center sm:text-left flex flex-col items-center sm:items-start shrink-0">
          <div className="flex items-baseline gap-2">
            <span className="text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white font-mono tracking-tight">
              {averageRating}
            </span>
            <span className="text-slate-400 font-semibold text-lg">/ 5</span>
          </div>

          <div className="flex items-center gap-1 my-1.5">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`w-4 h-4 ${
                  star <= Math.round(Number(averageRating))
                    ? 'text-amber-400 fill-amber-400'
                    : 'text-slate-300 dark:text-slate-600'
                }`}
              />
            ))}
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            {totalReviews} {totalReviews === 1 ? 'verified review' : 'verified reviews'}
          </p>
        </div>

        {/* Rating Breakdown Bars */}
        <div className="flex-1 w-full space-y-1.5 border-t md:border-t-0 md:border-l border-slate-200 dark:border-slate-800 pt-4 md:pt-0 md:pl-6">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = starCounts[star] || 0;
            const pct = totalReviews > 0 ? Math.round((count / totalReviews) * 100) : star === 5 ? 85 : star === 4 ? 15 : 0;
            return (
              <div key={star} className="flex items-center gap-2 text-xs">
                <span className="w-12 text-slate-500 dark:text-slate-400 flex items-center gap-1 shrink-0 font-medium">
                  <span>{star}</span>
                  <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                </span>
                <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-700/60 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-400 rounded-full transition-all duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-8 text-right text-slate-400 font-mono text-[11px] shrink-0">
                  {pct}%
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Review Submission Form (Only for Installed Apps / Active Tenants) */}
      <div className="p-5 bg-white dark:bg-[#0F1B33] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
        {isInstalled ? (
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-950/70 text-[#0A58CA] dark:text-[#84CC16] flex items-center justify-center">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                    Leave a Review for {app.name}
                  </h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Sharing feedback as <strong className="text-slate-700 dark:text-slate-300">{workspace.companyName}</strong> ({workspace.plan} Tier)
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-[#84CC16] bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 rounded-full border border-emerald-200/70 dark:border-emerald-800/60">
                <ShieldCheck className="w-3 h-3" />
                Verified Active User
              </span>
            </div>

            {submittedSuccess ? (
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 rounded-xl text-emerald-800 dark:text-emerald-200 text-xs flex items-center gap-2 animate-in fade-in">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-[#84CC16] shrink-0" />
                <span>Thank you! Your verified tenant review and rating have been posted.</span>
              </div>
            ) : (
              <form onSubmit={handleSubmitReview} className="space-y-4">
                {/* 5-Star Rating Picker */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Your Rating *
                  </label>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => {
                      const isHighlighted = (hoverRating !== null ? hoverRating : rating) >= star;
                      return (
                        <button
                          key={star}
                          type="button"
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(null)}
                          onClick={() => setRating(star)}
                          className="p-1 hover:scale-110 transition-transform focus:outline-hidden"
                          aria-label={`Rate ${star} stars`}
                        >
                          <Star
                            className={`w-6 h-6 transition-colors ${
                              isHighlighted
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-slate-300 dark:text-slate-600'
                            }`}
                          />
                        </button>
                      );
                    })}
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200 ml-2">
                      {rating === 5
                        ? '5.0 - Excellent & Essential'
                        : rating === 4
                        ? '4.0 - Very Good'
                        : rating === 3
                        ? '3.0 - Average'
                        : rating === 2
                        ? '2.0 - Needs Improvement'
                        : '1.0 - Poor'}
                    </span>
                  </div>
                </div>

                {/* Author Name and Review Title Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Author / Role
                    </label>
                    <input
                      type="text"
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                      placeholder="e.g. Finance Lead, Store Manager"
                      className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-[#132345] border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:border-[#0A58CA]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Headline / Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Greatly simplified our reconciliation"
                      className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-[#132345] border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:border-[#0A58CA]"
                    />
                  </div>
                </div>

                {/* Review Text Area */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Written Review *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share how this app functions in your business workflow, integration stability, and overall experience..."
                    className="w-full text-xs px-3 py-2.5 bg-slate-50 dark:bg-[#132345] border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:border-[#0A58CA] resize-none"
                  />
                </div>

                <div className="flex items-center justify-between pt-1">
                  <p className="text-[11px] text-slate-400">
                    Reviews from verified tenants are published immediately to help other African SMEs.
                  </p>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0A58CA] hover:bg-[#07419A] text-white text-xs font-bold rounded-xl transition-colors shadow-xs"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit Review</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        ) : (
          <div className="p-4 bg-slate-50 dark:bg-[#0D182E] rounded-xl border border-slate-200/80 dark:border-slate-800/80 flex items-start gap-3 text-xs">
            <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 shrink-0">
              <AlertCircle className="w-4 h-4" />
            </div>
            <div className="space-y-1">
              <p className="font-bold text-slate-900 dark:text-white">
                Verified Tenant Reviews Only
              </p>
              <p className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
                To guarantee authenticity and protect African MSMEs against fraudulent testimonials, only organizations with active installed instances of <strong>{app.name}</strong> can submit ratings and written feedback.
              </p>
              <p className="text-[11px] text-[#0A58CA] dark:text-[#84CC16] font-semibold pt-0.5">
                Connect this application to your workspace to activate rating permissions.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Existing Reviews List */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
          User Reviews ({appReviews.length})
        </h4>

        {appReviews.length === 0 ? (
          <div className="p-8 text-center bg-slate-50/50 dark:bg-[#0F1B33]/50 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
            <MessageSquare className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              No written reviews yet for {app.name}
            </p>
            <p className="text-[11px] text-slate-400 mt-1 max-w-sm mx-auto">
              Be the first verified business to share your operational experience with this tool.
            </p>
          </div>
        ) : (
          appReviews.map((rev) => {
            const hasVoted = votedIds.has(rev.id);
            return (
              <div
                key={rev.id}
                className="p-4 bg-white dark:bg-[#0F1B33] rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-2.5 transition-colors"
              >
                {/* Header: Star rating & Author */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-3.5 h-3.5 ${
                            star <= rev.rating
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-slate-300 dark:text-slate-600'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {rev.title}
                    </span>
                  </div>

                  <span className="text-[10px] text-slate-400 font-mono">
                    {rev.createdAt}
                  </span>
                </div>

                {/* Body Comment */}
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {rev.comment}
                </p>

                {/* Footer metadata: Author info & Helpful button */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5 text-[#0A58CA] dark:text-[#84CC16]" />
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {rev.authorName}
                    </span>
                    <span>·</span>
                    <span className="text-slate-500">{rev.authorCompany}</span>
                    <span className="text-[10px] px-1.5 py-0.2 bg-slate-100 dark:bg-slate-800 rounded font-mono">
                      {rev.authorPlan}
                    </span>
                    {rev.isVerifiedTenant && (
                      <span className="text-emerald-600 dark:text-[#84CC16] font-semibold text-[10px]">
                        ✓ Verified Tenant
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleHelpfulClick(rev.id)}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] transition-colors ${
                      hasVoted
                        ? 'bg-blue-50 dark:bg-blue-950 text-[#0A58CA] dark:text-[#84CC16] border-[#0A58CA]/40 font-bold'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <ThumbsUp className="w-3 h-3" />
                    <span>Helpful ({rev.helpfulCount})</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
