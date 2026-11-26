import React, { useEffect, useRef, useState } from 'react';
import { X, Star, MessageSquarePlus, CheckCircle2, Sparkles, Send, Lightbulb } from 'lucide-react';
import { useMsmeBooks } from '../context/MsmeBooksContext';
import { FeedbackRecord } from '../types';

const FEEDBACK_CATEGORIES: FeedbackRecord['category'][] = [
  'New Module Request',
  'Feature Improvement',
  'Pricing & Bundles',
  'UX & Performance',
  'General',
];

const MODULE_IDEA_STARTERS = [
  'WhatsApp Invoice Bot',
  'Customs & Import Duty',
  'Cold-Chain Fleet Telemetry',
  'Cooperative Thrift / Esusu',
];

const TARGET_INDUSTRIES = [
  'Cross-Industry',
  'Retail & Supermarket',
  'Wholesale & Distribution',
  'Manufacturing & MRP',
  'Healthcare & Pharmacy',
  'Logistics & Fleet',
  'Hospitality & F&B',
  'Professional Services',
];

export const SubmitFeedbackModal: React.FC = () => {
  const {
    isFeedbackOpen,
    setIsFeedbackOpen,
    feedbackInitialCategory,
    submitFeedback,
    feedbackItems,
  } = useMsmeBooks();

  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [category, setCategory] = useState<FeedbackRecord['category']>(feedbackInitialCategory);
  const [suggestedModuleName, setSuggestedModuleName] = useState('');
  const [targetIndustry, setTargetIndustry] = useState('Cross-Industry');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<{
    category: FeedbackRecord['category'];
    moduleName?: string;
  } | null>(null);

  const suggestedModuleInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isFeedbackOpen) return;
    setCategory(feedbackInitialCategory);
    setSubmittedRecord(null);
    setErrorMsg(null);
    if (feedbackInitialCategory === 'New Module Request') {
      const timer = window.setTimeout(() => {
        suggestedModuleInputRef.current?.focus();
      }, 60);
      return () => window.clearTimeout(timer);
    }
  }, [isFeedbackOpen, feedbackInitialCategory]);

  if (!isFeedbackOpen) return null;

  const activeStars = hoverRating || rating;
  const isNewModuleTopic = category === 'New Module Request';

  const handleClose = () => {
    setSubmittedRecord(null);
    setErrorMsg(null);
    setIsFeedbackOpen(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isNewModuleTopic && !suggestedModuleName.trim() && !message.trim()) {
      setErrorMsg('Please enter a suggested module name or describe the workflow you need.');
      return;
    }
    if (!message.trim() && !suggestedModuleName.trim()) {
      setErrorMsg('Please share a brief note or suggestion before submitting.');
      return;
    }
    const finalMessage =
      message.trim() ||
      `Requested new module: ${suggestedModuleName.trim()} (${targetIndustry})`;
    setErrorMsg(null);
    submitFeedback({
      rating,
      category,
      suggestedModuleName: suggestedModuleName.trim() || undefined,
      targetIndustry: isNewModuleTopic ? targetIndustry : undefined,
      message: finalMessage,
      email: email.trim() || undefined,
    });
    setSubmittedRecord({
      category,
      moduleName: suggestedModuleName.trim() || undefined,
    });
    setSuggestedModuleName('');
    setMessage('');
    setEmail('');
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="submit-feedback-title"
    >
      <div className="relative w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600/30 border border-blue-500/40 flex items-center justify-center">
              {isNewModuleTopic ? (
                <Lightbulb className="w-5 h-5 text-lime-400" />
              ) : (
                <MessageSquarePlus className="w-5 h-5 text-lime-400" />
              )}
            </div>
            <div>
              <h3 id="submit-feedback-title" className="text-base font-black tracking-tight">
                {isNewModuleTopic
                  ? 'Share Your Thought · Request a Module'
                  : 'Submit Marketplace Feedback'}
              </h3>
              <p className="text-xs text-slate-300">
                Tell our product team what new software modules you would like to see next
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close feedback modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {submittedRecord ? (
            <div className="py-6 text-center space-y-4">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <h4 className="text-lg font-black text-slate-900 dark:text-white">
                  Thank You for Sharing Your Thought!
                </h4>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-sm mx-auto">
                  {submittedRecord.moduleName ? (
                    <>
                      Your module suggestion <strong>{submittedRecord.moduleName}</strong> has been
                      logged for our product engineering roadmap.
                    </>
                  ) : (
                    <>
                      Your <strong>{submittedRecord.category}</strong> submission ({rating}/5 stars)
                      has been logged for our product engineering team.
                    </>
                  )}
                </p>
              </div>
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSubmittedRecord(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Suggest Another Module
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Category Chips */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-2">
                  Feedback Topic
                </label>
                <div className="flex flex-wrap gap-2">
                  {FEEDBACK_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer whitespace-nowrap ${
                        category === cat
                          ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-400'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Suggested Module Name */}
              <div>
                <label
                  htmlFor="feedback-suggested-module"
                  className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1"
                >
                  {isNewModuleTopic
                    ? 'What new module would you like to see?'
                    : 'Suggested Module / Integration Name'}{' '}
                  <span className="font-normal text-slate-400">
                    {isNewModuleTopic ? '(name or integration)' : '(optional)'}
                  </span>
                </label>
                <input
                  id="feedback-suggested-module"
                  ref={suggestedModuleInputRef}
                  type="text"
                  value={suggestedModuleName}
                  onChange={(e) => {
                    setSuggestedModuleName(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder="e.g. Cold-Chain Fleet IoT, Diaspora Remittance Ledger..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />

                {isNewModuleTopic && (
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Quick ideas:
                    </span>
                    {MODULE_IDEA_STARTERS.map((idea) => (
                      <button
                        key={idea}
                        type="button"
                        onClick={() => {
                          setSuggestedModuleName(idea);
                          if (errorMsg) setErrorMsg(null);
                        }}
                        className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/60 border border-slate-200 dark:border-slate-700 hover:border-blue-400 text-[11px] font-semibold text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
                      >
                        + {idea}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {isNewModuleTopic && (
                <div>
                  <label
                    htmlFor="feedback-target-industry"
                    className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1"
                  >
                    Target Industry / Vertical
                  </label>
                  <select
                    id="feedback-target-industry"
                    value={targetIndustry}
                    onChange={(e) => setTargetIndustry(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                  >
                    {TARGET_INDUSTRIES.map((ind) => (
                      <option key={ind} value={ind}>
                        {ind}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Feedback Message */}
              <div>
                <label
                  htmlFor="feedback-message"
                  className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1"
                >
                  {isNewModuleTopic
                    ? 'How would this module help your business?'
                    : 'Your Ideas or Improvements'}{' '}
                  <span className="text-rose-500">*</span>
                </label>
                <textarea
                  id="feedback-message"
                  rows={3}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder="Describe the workflow, local tax/compliance requirement, or integration you would like this module to solve..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>

              {/* Star Rating */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                  Marketplace Experience Rating
                </label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setRating(star)}
                      aria-label={`Rate ${star} out of 5 stars`}
                      className="p-1 rounded-xl hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-transform hover:scale-110 cursor-pointer"
                    >
                      <Star
                        className={`w-6 h-6 transition-colors ${
                          star <= activeStars
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-300 dark:text-slate-600'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-xs font-bold text-slate-600 dark:text-slate-300">
                    {activeStars === 5
                      ? 'Excellent'
                      : activeStars === 4
                        ? 'Great'
                        : activeStars === 3
                          ? 'Good'
                          : activeStars === 2
                            ? 'Fair'
                            : 'Needs Work'}
                  </span>
                </div>
              </div>

              {/* Contact Email */}
              <div>
                <label
                  htmlFor="feedback-email"
                  className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1"
                >
                  Work Email for Launch Notification <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <input
                  id="feedback-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {errorMsg && (
                <p className="text-xs font-bold text-rose-600 dark:text-rose-400">{errorMsg}</p>
              )}

              <div className="flex items-center justify-between pt-2">
                <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1 tabular-nums">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  {feedbackItems.length} community suggestions logged
                </span>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black shadow-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isNewModuleTopic ? 'Submit Module Idea' : 'Submit Feedback'}</span>
                </button>
              </div>
            </form>
          )}

          {/* Recent Submissions Preview */}
          {feedbackItems.length > 0 && !submittedRecord && (
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                Recent Community Suggestions
              </p>
              <div className="space-y-2 max-h-28 overflow-y-auto pr-1">
                {feedbackItems.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/60 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-800 dark:text-slate-100 truncate">
                        {item.suggestedModuleName || item.category}
                        {item.targetIndustry ? ` · ${item.targetIndustry}` : ''}
                      </span>
                      <span className="text-amber-500 font-bold shrink-0">{'★'.repeat(item.rating)}</span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 mt-0.5 line-clamp-1">
                      {item.message}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
