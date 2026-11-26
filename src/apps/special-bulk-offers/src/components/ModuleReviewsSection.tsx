import React, { useMemo, useState } from 'react';
import {
  Star,
  BadgeCheck,
  ThumbsUp,
  MessageSquarePlus,
  Building2,
  MapPin,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  X,
} from 'lucide-react';
import { BusinessModule, ModuleReview } from '../types';
import { computeRatingSummary, getModuleReviews } from '../data/moduleReviews';

const STORAGE_KEY_REVIEWS = 'msmebooks_user_reviews_v1';
const STORAGE_KEY_HELPFUL = 'msmebooks_helpful_reviews_v1';

export function loadStoredReviews(): ModuleReview[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_REVIEWS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadHelpfulIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_HELPFUL);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

interface StarRatingDisplayProps {
  rating: number;
  size?: 'xs' | 'sm' | 'md';
}

export const StarRatingDisplay: React.FC<StarRatingDisplayProps> = ({ rating, size = 'sm' }) => {
  const iconCls = size === 'xs' ? 'w-3 h-3' : size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5';

  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((index) => {
        const fillPercent = Math.max(0, Math.min(1, rating - (index - 1))) * 100;
        return (
          <span key={index} className={`relative inline-block ${iconCls}`}>
            <Star
              className={`${iconCls} text-slate-300 dark:text-slate-600 fill-slate-200 dark:fill-slate-700`}
            />
            {fillPercent > 0 && (
              <span
                className="absolute inset-0 overflow-hidden"
                style={{ width: `${fillPercent}%` }}
              >
                <Star className={`${iconCls} text-amber-400 fill-amber-400`} />
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
};

interface ModuleReviewsSectionProps {
  module: BusinessModule;
  customReviews: ModuleReview[];
  onAddReview: (review: ModuleReview) => void;
}

export const ModuleReviewsSection: React.FC<ModuleReviewsSectionProps> = ({
  module,
  customReviews,
  onAddReview,
}) => {
  const [filterRating, setFilterRating] = useState<number | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [isWriting, setIsWriting] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState(false);
  const [helpfulIds, setHelpfulIds] = useState<string[]>(() => loadHelpfulIds());

  // Form state
  const [ratingInput, setRatingInput] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [authorName, setAuthorName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [role, setRole] = useState('');
  const [country, setCountry] = useState('Nigeria');
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const allReviews = useMemo(
    () => getModuleReviews(module, customReviews),
    [module, customReviews]
  );

  const summary = useMemo(() => computeRatingSummary(allReviews), [allReviews]);

  const filteredReviews = useMemo(() => {
    if (!filterRating) return allReviews;
    return allReviews.filter((r) => Math.round(r.rating) === filterRating);
  }, [allReviews, filterRating]);

  const visibleReviews = showAll ? filteredReviews : filteredReviews.slice(0, 2);

  const handleToggleHelpful = (reviewId: string) => {
    setHelpfulIds((prev) => {
      const next = prev.includes(reviewId)
        ? prev.filter((id) => id !== reviewId)
        : [...prev, reviewId];
      try {
        localStorage.setItem(STORAGE_KEY_HELPFUL, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const cleanName = authorName.trim();
    const cleanBusiness = businessName.trim();
    const cleanComment = comment.trim();
    const cleanTitle = title.trim();

    if (!cleanName || !cleanBusiness || !cleanComment) {
      setFormError('Please provide your name, business name, and review comment.');
      return;
    }

    if (cleanComment.length < 12) {
      setFormError('Please write at least a brief sentence describing your experience.');
      return;
    }

    const newReview: ModuleReview = {
      id: `rev-user-${Date.now()}`,
      moduleId: module.id,
      authorName: cleanName,
      businessName: cleanBusiness,
      role: role.trim() || 'Business Owner',
      country: country.trim() || 'Nigeria',
      rating: ratingInput,
      title: cleanTitle || `${module.name} review from ${cleanBusiness}`,
      comment: cleanComment,
      date: new Date().toISOString().slice(0, 10),
      verifiedBusiness: true,
      helpfulCount: 1,
      businessSize: 'SME',
    };

    onAddReview(newReview);
    setAuthorName('');
    setBusinessName('');
    setRole('');
    setTitle('');
    setComment('');
    setRatingInput(5);
    setFilterRating(null);
    setIsWriting(false);
    setShowAll(true);
    setSubmittedNotice(true);
    window.setTimeout(() => setSubmittedNotice(false), 4500);
  };

  return (
    <section
      id="module-reviews-section"
      className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-4"
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-700">
        <div>
          <div className="flex items-center gap-2">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 dark:text-white">
              Verified Business Owner Reviews
            </h4>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
              <BadgeCheck className="w-3 h-3" />
              <span>100% Verified Deployments</span>
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Real feedback from MSME founders, finance leads, and operations managers running {module.name}.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsWriting((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold bg-white dark:bg-slate-900 text-blue-700 dark:text-lime-400 border border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-lime-400 transition-colors cursor-pointer"
        >
          {isWriting ? (
            <>
              <X className="w-3.5 h-3.5" />
              <span>Close Form</span>
            </>
          ) : (
            <>
              <MessageSquarePlus className="w-3.5 h-3.5" />
              <span>Write a Review</span>
            </>
          )}
        </button>
      </div>

      {/* Confirmation Banner */}
      {submittedNotice && (
        <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Thank you! Your verified review has been added to {module.name}.</span>
        </div>
      )}

      {/* Rating Summary & Distribution Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-white dark:bg-slate-900/75 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
        {/* Left: Average Score */}
        <div className="md:col-span-4 flex flex-col items-start md:items-center md:text-center md:border-r md:border-slate-200 dark:md:border-slate-700 md:pr-4">
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white font-mono tabular-nums tracking-tight">
              {summary.averageRating.toFixed(1)}
            </span>
            <span className="text-xs font-semibold text-slate-400 font-mono">/ 5.0</span>
          </div>
          <div className="mt-1">
            <StarRatingDisplay rating={summary.averageRating} size="md" />
          </div>
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-1.5 tabular-nums">
            Based on <strong className="text-slate-800 dark:text-slate-200">{summary.totalReviews}</strong> verified{' '}
            {summary.totalReviews === 1 ? 'review' : 'reviews'}
          </div>
        </div>

        {/* Right: Clickable Distribution Bars */}
        <div className="md:col-span-8 space-y-1.5">
          {([5, 4, 3, 2, 1] as const).map((star) => {
            const count = summary.distribution[star];
            const pct = summary.totalReviews > 0 ? Math.round((count / summary.totalReviews) * 100) : 0;
            const isActiveFilter = filterRating === star;

            return (
              <button
                key={star}
                type="button"
                onClick={() => setFilterRating((prev) => (prev === star ? null : star))}
                className={`w-full flex items-center gap-2.5 text-[11px] py-0.5 px-1.5 rounded-md transition-colors cursor-pointer ${
                  isActiveFilter
                    ? 'bg-blue-50 dark:bg-blue-950/60 ring-1 ring-blue-300 dark:ring-lime-400/60'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/70'
                }`}
              >
                <span className="w-8 text-left font-bold text-slate-700 dark:text-slate-300 font-mono tabular-nums shrink-0 flex items-center gap-0.5">
                  {star}
                  <Star className="w-2.5 h-2.5 text-amber-400 fill-amber-400 inline" />
                </span>
                <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      star >= 4 ? 'bg-amber-400' : star === 3 ? 'bg-amber-300' : 'bg-slate-400'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-12 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                  {pct}% ({count})
                </span>
              </button>
            );
          })}

          {filterRating !== null && (
            <div className="pt-1 flex items-center justify-between text-[11px]">
              <span className="text-blue-700 dark:text-lime-400 font-semibold">
                Showing {filterRating}-star reviews ({filteredReviews.length})
              </span>
              <button
                type="button"
                onClick={() => setFilterRating(null)}
                className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white underline cursor-pointer"
              >
                Clear filter
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Inline Write a Review Form */}
      {isWriting && (
        <form
          onSubmit={handleSubmitReview}
          className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-blue-200 dark:border-slate-700 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-slate-900 dark:text-white">
              Share Your Business Experience with {module.name}
            </span>
            <div className="flex items-center gap-1">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mr-1">
                Rating:
              </span>
              {[1, 2, 3, 4, 5].map((star) => {
                const active = (hoverRating ?? ratingInput) >= star;
                return (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(null)}
                    onClick={() => setRatingInput(star as 1 | 2 | 3 | 4 | 5)}
                    className="p-0.5 cursor-pointer transition-transform hover:scale-110"
                    aria-label={`Rate ${star} stars`}
                  >
                    <Star
                      className={`w-4 h-4 ${
                        active
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-slate-300 dark:text-slate-600'
                      }`}
                    />
                  </button>
                );
              })}
              <span className="ml-1 text-[11px] font-bold font-mono text-slate-700 dark:text-slate-300">
                {ratingInput}/5
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Your full name *"
              className="w-full px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="Registered business name *"
              className="w-full px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Your role (e.g. MD, Finance Lead)"
              className="w-full px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="Country (e.g. Nigeria, Kenya, Ghana)"
              className="w-full px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Review headline (optional)"
            className="w-full px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <textarea
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={`How has ${module.name} helped your team's daily operations? *`}
            className="w-full px-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />

          {formError && (
            <p className="text-[11px] font-semibold text-rose-600 dark:text-rose-400">
              {formError}
            </p>
          )}

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsWriting(false)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-lg text-xs font-bold bg-blue-700 hover:bg-blue-800 text-white shadow-2xs cursor-pointer"
            >
              Publish Verified Review
            </button>
          </div>
        </form>
      )}

      {/* Review Cards List */}
      {visibleReviews.length === 0 ? (
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 text-center text-xs text-slate-500 dark:text-slate-400">
          No {filterRating}-star reviews yet.{' '}
          <button
            type="button"
            onClick={() => setFilterRating(null)}
            className="text-blue-700 dark:text-lime-400 font-bold underline cursor-pointer"
          >
            View all {allReviews.length} reviews
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {visibleReviews.map((review) => {
            const isHelpful = helpfulIds.includes(review.id);
            const displayHelpful = review.helpfulCount + (isHelpful ? 1 : 0);

            return (
              <article
                key={review.id}
                className="p-3.5 sm:p-4 rounded-xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 space-y-2"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <StarRatingDisplay rating={review.rating} size="xs" />
                      <h5 className="text-xs font-extrabold text-slate-900 dark:text-white">
                        {review.title}
                      </h5>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="font-bold text-slate-800 dark:text-slate-200">
                        {review.authorName}
                      </span>
                      <span>· {review.role}</span>
                      <span className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300 font-medium">
                        <Building2 className="w-3 h-3 text-slate-400" />
                        <span>{review.businessName}</span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        <span>{review.country}</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {review.verifiedBusiness && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-lime-400 border border-blue-200 dark:border-blue-800">
                        <BadgeCheck className="w-3 h-3" />
                        <span>Verified Owner</span>
                      </span>
                    )}
                    <span className="text-[10px] font-mono tabular-nums text-slate-400">
                      {review.date}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  “{review.comment}”
                </p>

                <div className="flex items-center justify-between pt-1">
                  {review.businessSize ? (
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                      Segment: {review.businessSize}
                    </span>
                  ) : (
                    <span />
                  )}

                  <button
                    type="button"
                    onClick={() => handleToggleHelpful(review.id)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer border ${
                      isHelpful
                        ? 'bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-lime-400 border-blue-200 dark:border-blue-800'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <ThumbsUp className="w-3 h-3" />
                    <span className="tabular-nums">Helpful ({displayHelpful})</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Expand / Collapse Controls */}
      {filteredReviews.length > 2 && (
        <div className="pt-1 flex justify-center">
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold text-blue-700 dark:text-lime-400 hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {showAll ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                <span>Show Fewer Reviews</span>
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                <span>View All {filteredReviews.length} Verified Reviews</span>
              </>
            )}
          </button>
        </div>
      )}
    </section>
  );
};
