import React, { useEffect, useState } from 'react';
import { X, Star, ShieldCheck, MessageSquarePlus, Check } from 'lucide-react';
import { PurchasedProduct, TemplateItem, TemplateReview } from '../types/marketplace';

interface LeaveReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  template: TemplateItem | null;
  purchase?: PurchasedProduct;
  existingReview?: TemplateReview;
  onSubmitReview: (payload: {
    templateId: string;
    rating: number;
    author: string;
    company: string;
    comment: string;
  }) => void;
}

const RATING_LABELS: Record<number, string> = {
  1: 'Poor — Needs major fixes',
  2: 'Fair — Below expectations',
  3: 'Good — Solid foundation',
  4: 'Great — High commercial value',
  5: 'Exceptional — Exceeded expectations',
};

const QUICK_PRAISE_PROMPTS = [
  'Fast MsmeBooks POS barcode & inventory sync',
  'Smooth local mobile money & card checkout',
  'Clean mobile layout and easy visual customization',
  'Tax-compliant receipts saved our accounting team hours',
];

export const LeaveReviewModal: React.FC<LeaveReviewModalProps> = ({
  isOpen,
  onClose,
  template,
  purchase,
  existingReview,
  onSubmitReview,
}) => {
  const [rating, setRating] = useState<number>(existingReview?.rating ?? 5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [author, setAuthor] = useState<string>(existingReview?.author ?? 'Chidi Okafor');
  const [company, setCompany] = useState<string>(
    existingReview?.company ?? 'Alaba Mega Supermarket Ltd'
  );
  const [comment, setComment] = useState<string>(existingReview?.comment ?? '');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && template) {
      setRating(existingReview?.rating ?? 5);
      setHoverRating(null);
      setAuthor(existingReview?.author ?? 'Chidi Okafor');
      setCompany(existingReview?.company ?? 'Alaba Mega Supermarket Ltd');
      setComment(existingReview?.comment ?? '');
      setErrorMsg(null);
    }
  }, [isOpen, template, existingReview]);

  if (!isOpen || !template) return null;

  const displayRating = hoverRating ?? rating;

  const handleAppendQuickPrompt = (snippet: string) => {
    setComment((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) return `${snippet}.`;
      if (trimmed.includes(snippet)) return prev;
      return `${trimmed}${trimmed.endsWith('.') ? '' : '.'} ${snippet}.`;
    });
    setErrorMsg(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedAuthor = author.trim();
    const trimmedCompany = company.trim() || 'Verified Business Owner';
    const trimmedComment = comment.trim();

    if (rating < 1 || rating > 5) {
      setErrorMsg('Please select a star rating from 1 to 5.');
      return;
    }
    if (!trimmedAuthor) {
      setErrorMsg('Please enter your name.');
      return;
    }
    if (trimmedComment.length < 10) {
      setErrorMsg('Please write at least 10 characters describing your experience.');
      return;
    }

    onSubmitReview({
      templateId: template.id,
      rating,
      author: trimmedAuthor,
      company: trimmedCompany,
      comment: trimmedComment,
    });
  };

  return (
    <div
      className="fixed inset-0 z-[70] overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={`Leave a review for ${template.title}`}
    >
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-xl w-full overflow-hidden border border-slate-200 dark:border-slate-800">
        {/* Modal Header */}
        <div className="px-5 sm:px-6 py-4 bg-gradient-to-r from-[#0A3D91] to-[#0F52BA] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center text-[#84CC16] shrink-0">
              <MessageSquarePlus className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-white leading-tight">
                {existingReview ? 'Edit Your Verified Review' : 'Leave a Review'}
              </h3>
              <p className="text-[11px] text-blue-100">
                Share verified feedback to help fellow MSMEs choose confidently
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close review modal"
            className="p-1.5 rounded-lg text-blue-100 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5 text-xs">
          {/* Purchased Template Summary Strip */}
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex items-center gap-3">
            <img
              src={template.thumbnail}
              alt={template.title}
              className="w-14 h-14 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
            />
            <div className="flex-1 min-w-0">
              <p className="font-extrabold text-sm text-slate-900 dark:text-white truncate">
                {template.title}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-400">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Verified Purchaser
                </span>
                {purchase && (
                  <>
                    <span>•</span>
                    <span className="font-mono">Order {purchase.orderNumber}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Interactive Star Rating Selector */}
          <div className="space-y-2">
            <label className="block font-bold text-slate-800 dark:text-slate-200">
              Overall Rating
            </label>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Star rating">
                {[1, 2, 3, 4, 5].map((starValue) => {
                  const filled = starValue <= displayRating;
                  return (
                    <button
                      key={starValue}
                      type="button"
                      onMouseEnter={() => setHoverRating(starValue)}
                      onMouseLeave={() => setHoverRating(null)}
                      onClick={() => {
                        setRating(starValue);
                        setErrorMsg(null);
                      }}
                      aria-label={`Rate ${starValue} out of 5 stars`}
                      aria-checked={rating === starValue}
                      role="radio"
                      className="p-1 rounded-lg hover:scale-110 transition-transform cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA]"
                    >
                      <Star
                        className={`w-7 h-7 transition-colors ${
                          filled
                            ? 'text-amber-500 fill-amber-400'
                            : 'text-slate-300 dark:text-slate-600'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              <div className="text-right">
                <span className="font-extrabold text-sm text-slate-900 dark:text-white tabular-nums block">
                  {displayRating}.0 / 5.0
                </span>
                <span className="text-[11px] font-semibold text-[#0F52BA] dark:text-[#84CC16]">
                  {RATING_LABELS[displayRating]}
                </span>
              </div>
            </div>
          </div>

          {/* Reviewer Identity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="review-author-input"
                className="block font-bold text-slate-800 dark:text-slate-200 mb-1"
              >
                Your Name
              </label>
              <input
                id="review-author-input"
                type="text"
                value={author}
                onChange={(e) => {
                  setAuthor(e.target.value);
                  setErrorMsg(null);
                }}
                placeholder="e.g. Chidi Okafor"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA]"
              />
            </div>

            <div>
              <label
                htmlFor="review-company-input"
                className="block font-bold text-slate-800 dark:text-slate-200 mb-1"
              >
                Business / Store Name
              </label>
              <input
                id="review-company-input"
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g. Alaba Mega Supermarket Ltd"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA]"
              />
            </div>
          </div>

          {/* Comment Box & Quick Highlight Prompts */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="review-comment-input"
                className="font-bold text-slate-800 dark:text-slate-200"
              >
                Your Review
              </label>
              <span className="text-[11px] text-slate-400 tabular-nums">
                {comment.trim().length} characters
              </span>
            </div>

            <textarea
              id="review-comment-input"
              rows={4}
              value={comment}
              onChange={(e) => {
                setComment(e.target.value);
                setErrorMsg(null);
              }}
              placeholder="How did this template perform for your business? Mention setup speed, POS/accounting integration, checkout speed, or vendor support..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white leading-relaxed focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA]"
            />

            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block">
                Quick highlights to include:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_PRAISE_PROMPTS.map((snippet) => (
                  <button
                    key={snippet}
                    type="button"
                    onClick={() => handleAppendQuickPrompt(snippet)}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 text-[11px] font-medium transition-colors cursor-pointer"
                  >
                    + {snippet}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {errorMsg && (
            <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 font-semibold">
              {errorMsg}
            </div>
          )}

          {/* Footer Buttons */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#0F52BA] hover:bg-[#0A3D91] text-white font-extrabold shadow-md flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Check className="w-4 h-4 text-[#84CC16]" />
              <span>{existingReview ? 'Update Review' : 'Publish Verified Review'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
