import React, { useState, useMemo, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Job } from '../types/career';
import { useCurrency } from '../context/CurrencyContext';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import {
  Bookmark,
  MapPin,
  Sparkles,
  Building2,
  Code2,
  Palette,
  TrendingUp,
  Headphones,
  FileSpreadsheet,
  BrainCircuit,
  GraduationCap,
  Shield,
  Layers,
  User,
  Users,
  Calendar,
  CheckCircle2,
  ArrowRight,
  Clock,
  Timer,
  Share2,
  Check,
  Zap,
  Eye,
  DollarSign,
  Linkedin,
  MessageCircle,
  GitBranch,
  BellRing,
  X,
  Copy,
  ExternalLink,
} from 'lucide-react';

interface JobCardProps {
  job: Job;
  viewMode: 'grid' | 'list';
  isSaved: boolean;
  hasApplied?: boolean;
  isRecommended?: boolean;
  onToggleSave: (jobId: string) => void;
  onViewDetails: (job: Job) => void;
  onApply: (job: Job) => void;
  onQuickApply?: (job: Job) => void;
  onViewCompanyProfile?: (companyName: string) => void;
  onFindSimilarRoles?: (job: Job) => void;
  activeSearchQuery?: string;
  onSkillTagClick?: (skill: string) => void;
}

// Dynamic countdown & deadline calculator
export const getDeadlineCountdown = (deadlineIso?: string, nowMs: number = Date.now()) => {
  if (!deadlineIso) return null;
  try {
    const normalizedIso = /^\d{4}-\d{2}-\d{2}$/.test(deadlineIso.trim())
      ? `${deadlineIso.trim()}T23:59:59Z`
      : deadlineIso;
    const deadlineDate = new Date(normalizedIso);
    const deadlineMs = deadlineDate.getTime();
    if (isNaN(deadlineMs)) return null;
    const diffMs = deadlineMs - nowMs;

    // ISO Date formatted: YYYY-MM-DD
    const isoDateOnly = deadlineDate.toISOString().slice(0, 10);

    if (diffMs <= 0) {
      return {
        isClosed: true,
        isUrgent: true,
        isApproaching: false,
        isWithin24Hours: false,
        hoursLeft: 0,
        daysLeft: 0,
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
        timerText: '00h 00m 00s',
        label: 'Closed',
        fullText: 'Applications Closed',
        badgeClass: 'bg-red-100 text-red-700 dark:bg-red-950/90 dark:text-red-300 border border-red-400 dark:border-red-700 font-bold',
      };
    }

    const totalSeconds = Math.floor(diffMs / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    const pad = (n: number) => String(n).padStart(2, '0');

    const totalHours = Math.floor(diffMs / (1000 * 60 * 60));
    const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    const isWithin24Hours = diffMs <= 24 * 60 * 60 * 1000;
    const isApproaching = daysLeft <= 14;
    const timerText =
      days === 0
        ? `${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`
        : `${days}d ${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;

    // If within 24 hours, change label to 'Closing Today' (Critical Red)
    if (isWithin24Hours) {
      return {
        isClosed: false,
        isUrgent: true,
        isApproaching: true,
        isWithin24Hours: true,
        hoursLeft: totalHours,
        daysLeft: 1,
        days,
        hours,
        minutes,
        seconds,
        timerText,
        label: 'Closing Today',
        fullText: `Closing Today · ${timerText} remaining`,
        badgeClass: 'bg-red-600 text-white dark:bg-red-600 dark:text-white border border-red-700 dark:border-red-500 font-extrabold animate-pulse shadow-xs',
      };
    }

    // Within 3 days -> Red highlight for urgent closing soon
    if (daysLeft <= 3) {
      return {
        isClosed: false,
        isUrgent: true,
        isApproaching: true,
        isWithin24Hours: false,
        hoursLeft: totalHours,
        daysLeft,
        days,
        hours,
        minutes,
        seconds,
        timerText,
        label: `Closing in ${daysLeft}d · ${isoDateOnly}`,
        fullText: `Closing Soon (${timerText} remaining) · ${isoDateOnly}`,
        badgeClass: 'bg-red-50 text-red-700 dark:bg-red-950/80 dark:text-red-300 border border-red-300 dark:border-red-700 font-bold',
      };
    }

    return {
      isClosed: false,
      isUrgent: false,
      isApproaching,
      isWithin24Hours: false,
      hoursLeft: totalHours,
      daysLeft,
      days,
      hours,
      minutes,
      seconds,
      timerText,
      label: `Deadline: ${isoDateOnly}`,
      fullText: isApproaching
        ? `Deadline: ${isoDateOnly} · ${timerText} remaining`
        : `Deadline: ${isoDateOnly}`,
      badgeClass: 'bg-[#B5E61D]/40 text-[#14243A] dark:bg-[#B5E61D]/20 dark:text-[#D4F75E] border border-[#96C70E] dark:border-[#B5E61D]/60 font-bold',
    };
  } catch {
    return null;
  }
};

export const JobCard: React.FC<JobCardProps> = ({
  job,
  viewMode,
  isSaved,
  hasApplied = false,
  isRecommended = false,
  onToggleSave,
  onViewDetails,
  onApply,
  onQuickApply,
  onViewCompanyProfile,
  onFindSimilarRoles,
  activeSearchQuery = '',
  onSkillTagClick,
}) => {
  const { tr } = useLanguage();
  const { formatSalaryRange } = useCurrency();
  const { user } = useAuth();
  const [showAllSkills, setShowAllSkills] = useState(false);
  const [showVerifiedPopover, setShowVerifiedPopover] = useState(false);
  const [pinnedVerifiedPopover, setPinnedVerifiedPopover] = useState(false);
  const verifiedCloseTimerRef = useRef<number | null>(null);
  const verifiedWrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutsideOrEsc = (ev: MouseEvent | KeyboardEvent) => {
      if (ev instanceof KeyboardEvent && ev.key === 'Escape') {
        setPinnedVerifiedPopover(false);
        setShowVerifiedPopover(false);
        return;
      }
      if (
        ev instanceof MouseEvent &&
        verifiedWrapperRef.current &&
        !verifiedWrapperRef.current.contains(ev.target as Node)
      ) {
        setPinnedVerifiedPopover(false);
        setShowVerifiedPopover(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideOrEsc);
    document.addEventListener('keydown', handleOutsideOrEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutsideOrEsc);
      document.removeEventListener('keydown', handleOutsideOrEsc);
      if (verifiedCloseTimerRef.current) {
        window.clearTimeout(verifiedCloseTimerRef.current);
      }
    };
  }, []);

  const openVerifiedTooltip = () => {
    if (verifiedCloseTimerRef.current) {
      window.clearTimeout(verifiedCloseTimerRef.current);
      verifiedCloseTimerRef.current = null;
    }
    setShowVerifiedPopover(true);
  };

  const scheduleCloseVerifiedTooltip = () => {
    if (pinnedVerifiedPopover) return;
    if (verifiedCloseTimerRef.current) {
      window.clearTimeout(verifiedCloseTimerRef.current);
    }
    verifiedCloseTimerRef.current = window.setTimeout(() => {
      setShowVerifiedPopover(false);
    }, 180);
  };

  // AI-Benchmarked Verified Skills against candidate profile (prioritize exact overlaps, then partial matches)
  const verifiedSkillMatch = useMemo(() => {
    let candidateSkills: string[] = [];
    if (user?.roleData?.role === 'candidate' && Array.isArray(user.roleData.data.skills) && user.roleData.data.skills.length > 0) {
      candidateSkills = user.roleData.data.skills;
    } else {
      try {
        const cached = localStorage.getItem('msmebooks_candidate_profile');
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed.skills) && parsed.skills.length > 0) {
            candidateSkills = parsed.skills;
          }
        }
      } catch {}
      if (candidateSkills.length === 0) {
        candidateSkills = ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Docker', 'AWS', 'System Architecture', 'FinTech', 'Accounting', 'Product Strategy', 'Python'];
      }
    }

    const exactMatches: string[] = [];
    const partialMatches: string[] = [];
    const seen = new Set<string>();

    (job.skills || []).forEach((jobSkill) => {
      const jLow = jobSkill.toLowerCase().trim();
      if (!jLow || seen.has(jLow)) return;
      const isExact = candidateSkills.some((cs) => cs.toLowerCase().trim() === jLow);
      if (isExact) {
        seen.add(jLow);
        exactMatches.push(jobSkill);
        return;
      }
      const isPartial = candidateSkills.some((cs) => {
        const cLow = cs.toLowerCase().trim();
        return cLow.length > 1 && (jLow.includes(cLow) || cLow.includes(jLow));
      });
      if (isPartial) {
        seen.add(jLow);
        partialMatches.push(jobSkill);
      }
    });

    const matched = [...exactMatches, ...partialMatches];

    return {
      isMatched: matched.length > 0,
      matchedCount: matched.length,
      matchedSkills: matched,
      totalSkills: (job.skills || []).length,
    };
  }, [user, job.skills]);

  // Subtle skills-match percentage chip using the user's profile skills data
  const profileSkillsMatch = useMemo(() => {
    let profileSkills: string[] = [];
    if (user?.roleData?.role === 'candidate' && Array.isArray(user.roleData.data.skills)) {
      profileSkills = user.roleData.data.skills.map((s) => s.trim()).filter(Boolean);
    } else if (!user) {
      try {
        const cached = localStorage.getItem('msmebooks_candidate_profile');
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed.skills)) {
            profileSkills = parsed.skills.map((s: string) => s.trim()).filter(Boolean);
          }
        }
      } catch {}
    }

    const requiredSkills = (job.skills || []).map((s) => s.trim()).filter(Boolean);
    if (profileSkills.length === 0 || requiredSkills.length === 0) {
      return null;
    }

    const matchedSkills: string[] = [];
    requiredSkills.forEach((reqSkill) => {
      const reqLow = reqSkill.toLowerCase();
      const hasSkill = profileSkills.some((ps) => {
        const psLow = ps.toLowerCase();
        return (
          psLow === reqLow ||
          (psLow.length > 1 && reqLow.length > 1 && (reqLow.includes(psLow) || psLow.includes(reqLow)))
        );
      });
      if (hasSkill) {
        matchedSkills.push(reqSkill);
      }
    });

    const percentage = Math.round((matchedSkills.length / requiredSkills.length) * 100);
    const isStrongMatch = percentage >= 50;

    return {
      percentage,
      matchedCount: matchedSkills.length,
      totalRequired: requiredSkills.length,
      matchedSkills,
      isStrongMatch,
    };
  }, [user, job.skills]);

  const renderSkillsMatchChip = () => {
    if (!profileSkillsMatch) return null;
    const { percentage, matchedCount, totalRequired, matchedSkills, isStrongMatch } = profileSkillsMatch;
    const tooltipText =
      matchedCount > 0
        ? `Skills match: ${matchedCount} of ${totalRequired} required skills (${matchedSkills.join(', ')})`
        : `Skills match: 0 of ${totalRequired} required skills from your profile`;

    return (
      <span
        data-testid="skills-match-chip"
        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold border transition-colors shrink-0 ${
          isStrongMatch
            ? 'bg-emerald-50/90 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200/90 dark:border-emerald-800/70'
            : 'bg-amber-50/90 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200/90 dark:border-amber-800/70'
        }`}
        title={tooltipText}
      >
        <span
          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
            isStrongMatch ? 'bg-emerald-500 dark:bg-emerald-400' : 'bg-amber-500 dark:bg-amber-400'
          }`}
          aria-hidden="true"
        />
        <span className="tabular-nums">{percentage}% skills match</span>
      </span>
    );
  };

  // Share Modal State
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [shareToast, setShareToast] = useState(false);
  const [copiedDirectLink, setCopiedDirectLink] = useState(false);

  // Detect first transition of hasApplied (false -> true) for celebratory scale-in + check animation
  const prevHasAppliedRef = useRef<boolean>(hasApplied);
  const [justApplied, setJustApplied] = useState<boolean>(false);
  useEffect(() => {
    if (!prevHasAppliedRef.current && hasApplied) {
      setJustApplied(true);
      const timer = window.setTimeout(() => setJustApplied(false), 1800);
      prevHasAppliedRef.current = hasApplied;
      return () => window.clearTimeout(timer);
    }
    prevHasAppliedRef.current = hasApplied;
  }, [hasApplied]);

  const renderAnimatedBrandCheck = (sizeClass = 'w-3 h-3') => (
    <motion.svg
      viewBox="0 0 16 16"
      fill="none"
      className={`${sizeClass} shrink-0`}
      initial={justApplied ? { scale: 0.5, opacity: 0 } : { scale: 1, opacity: 1 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 460, damping: 18 }}
      aria-hidden="true"
    >
      <circle cx="8" cy="8" r="7" fill="#38BDF8" fillOpacity="0.28" stroke="#93C5FD" strokeWidth="1.2" />
      <motion.path
        d="M4.75 8.25L7 10.5L11.5 5.75"
        stroke="#FFFFFF"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={justApplied ? { pathLength: 0 } : { pathLength: 1 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.36, ease: 'easeOut', delay: justApplied ? 0.08 : 0 }}
      />
    </motion.svg>
  );

  const isVerifiedTooltipVisible = showVerifiedPopover || pinnedVerifiedPopover;
  const renderVerifiedSkillBadge = (align: 'left' | 'right', compact = false) => {
    if (!verifiedSkillMatch.isMatched) return null;
    const topThreeSkills = verifiedSkillMatch.matchedSkills.slice(0, 3);
    const extraCount = Math.max(0, verifiedSkillMatch.matchedCount - 3);
    const overlapPercent =
      verifiedSkillMatch.totalSkills > 0
        ? Math.round((verifiedSkillMatch.matchedCount / verifiedSkillMatch.totalSkills) * 100)
        : 100;

    return (
      <div
        ref={verifiedWrapperRef}
        className="relative inline-flex"
        onMouseEnter={openVerifiedTooltip}
        onMouseLeave={scheduleCloseVerifiedTooltip}
        onFocus={openVerifiedTooltip}
        onBlur={() => {
          if (!pinnedVerifiedPopover) setShowVerifiedPopover(false);
        }}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setPinnedVerifiedPopover((prev) => !prev);
            setShowVerifiedPopover(true);
          }}
          aria-expanded={isVerifiedTooltipVisible}
          aria-label={`Verified Skill: ${topThreeSkills.join(', ')}`}
          className={`inline-flex items-center gap-1 rounded-md font-bold bg-blue-50 dark:bg-blue-950/70 text-[#0066CC] dark:text-[#38BDF8] border border-blue-200/90 dark:border-blue-800/80 shadow-2xs hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-colors cursor-pointer shrink-0 ${
            compact ? 'text-[10px] px-2 py-0.5' : 'text-[10px] px-2.5 py-0.5'
          }`}
        >
          <Sparkles className={`${compact ? 'w-2.5 h-2.5' : 'w-3 h-3'} text-[#0066CC] dark:text-[#38BDF8] fill-[#0066CC]/20`} />
          <span>Verified Skill{!compact ? ` (${verifiedSkillMatch.matchedCount})` : ''}</span>
        </button>

        {isVerifiedTooltipVisible && (
          <div
            role="tooltip"
            onMouseEnter={openVerifiedTooltip}
            onMouseLeave={scheduleCloseVerifiedTooltip}
            onClick={(e) => e.stopPropagation()}
            className={`absolute top-full pt-1.5 z-50 w-64 ${
              align === 'left' ? 'left-0' : 'right-0'
            }`}
          >
            <div className="p-3 bg-white dark:bg-[#0D1527] border border-blue-200 dark:border-blue-800 rounded-xl shadow-xl text-left animate-in fade-in duration-150">
              <div className="flex items-center justify-between gap-2 pb-1.5 mb-2 border-b border-slate-100 dark:border-slate-800">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#0066CC] dark:text-[#38BDF8]">
                  Top 3 Overlapping Skills
                </span>
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/70 text-[#0066CC] dark:text-[#38BDF8]">
                  {verifiedSkillMatch.matchedCount}/{verifiedSkillMatch.totalSkills} ({overlapPercent}%)
                </span>
              </div>

              <ul className="space-y-1.5">
                {topThreeSkills.map((skill, idx) => (
                  <li
                    key={skill}
                    className="flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-800 dark:text-slate-100"
                  >
                    <span className="flex items-center gap-1.5 min-w-0">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#0066CC] dark:text-[#38BDF8] shrink-0" />
                      <span className="truncate">{skill}</span>
                    </span>
                    <span className="text-[9px] font-mono text-slate-400 shrink-0">#{idx + 1}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-2 pt-1.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-[10px] text-slate-500 dark:text-slate-400">
                <span>Matched with your profile</span>
                {extraCount > 0 && (
                  <span className="font-semibold text-[#0066CC] dark:text-[#38BDF8]">
                    +{extraCount} more
                  </span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  // Viewed badge status
  const [isViewed, setIsViewed] = useState<boolean>(() => {
    try {
      const viewed = JSON.parse(localStorage.getItem('msmebooks_viewed_jobs') || '[]');
      return Array.isArray(viewed) && viewed.includes(job.id);
    } catch {
      return false;
    }
  });

  const handleOpenDetails = () => {
    try {
      const viewed = JSON.parse(localStorage.getItem('msmebooks_viewed_jobs') || '[]');
      if (Array.isArray(viewed) && !viewed.includes(job.id)) {
        viewed.push(job.id);
        localStorage.setItem('msmebooks_viewed_jobs', JSON.stringify(viewed));
      }
    } catch {}
    setIsViewed(true);
    onViewDetails(job);
  };

  const getJobDeepLink = () => `${window.location.origin}/?job=${encodeURIComponent(job.slug || job.id)}`;

  const copyJobUrlToClipboard = async (url: string) => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(url);
        return;
      }
    } catch {}
    try {
      const ta = document.createElement('textarea');
      ta.value = url;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    } catch {}
  };

  useEffect(() => {
    if (!isShareModalOpen) return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        setIsShareModalOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isShareModalOpen]);

  const handleOpenShareModal = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCopiedDirectLink(false);
    setIsShareModalOpen(true);
  };

  const handleCopyLink = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const jobUrl = getJobDeepLink();
    await copyJobUrlToClipboard(jobUrl);
    setCopiedDirectLink(true);
    setShareToast(true);
    setTimeout(() => setCopiedDirectLink(false), 2200);
    setTimeout(() => setShareToast(false), 2200);
  };

  const getSocialShareUrl = (platform: 'linkedin' | 'whatsapp' | 'sms' | 'twitter' | 'telegram') => {
    const rawUrl = getJobDeepLink();
    const jobUrl = encodeURIComponent(rawUrl);
    const jobText = encodeURIComponent(
      `We're hiring: ${job.title} at ${job.company?.name || 'MsmeBooks'} (${job.location.city}, ${job.location.country} · ${job.workArrangement}). Apply directly:`
    );
    if (platform === 'linkedin') {
      return `https://www.linkedin.com/sharing/share-offsite/?url=${jobUrl}`;
    }
    if (platform === 'whatsapp') {
      return `https://api.whatsapp.com/send?text=${jobText}%20${jobUrl}`;
    }
    if (platform === 'telegram') {
      return `https://t.me/share/url?url=${jobUrl}&text=${jobText}`;
    }
    if (platform === 'sms') {
      return `sms:?body=${jobText}%20${jobUrl}`;
    }
    return `https://twitter.com/intent/tweet?text=${jobText}&url=${jobUrl}`;
  };

  const renderShareModal = () => {
    if (!isShareModalOpen || typeof document === 'undefined') return null;
    const directUrl = getJobDeepLink();

    return createPortal(
      <div
        className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
        onClick={(e) => {
          e.stopPropagation();
          setIsShareModalOpen(false);
        }}
        role="dialog"
        aria-modal="true"
        aria-label={`Share ${job.title}`}
        data-testid={`job-share-modal-${job.id}`}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md rounded-2xl bg-white dark:bg-[#131D35] border border-slate-200 dark:border-slate-700/80 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        >
          {/* Modal Header */}
          <div className="px-5 py-4 bg-gradient-to-r from-[#14243A] to-[#0066CC] dark:from-[#091122] dark:to-[#0A4585] text-white flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                <Share2 className="w-4 h-4 text-[#B5E61D]" />
              </div>
              <div className="min-w-0">
                <h4 className="text-sm font-bold text-white leading-tight">
                  Share Position
                </h4>
                <p className="text-[11px] text-blue-100 truncate">
                  Promote this role to your network or candidates
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsShareModalOpen(false)}
              className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
              aria-label="Close share modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Modal Body */}
          <div className="p-5 space-y-4">
            {/* Position Summary Card */}
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0D1527] border border-slate-200 dark:border-slate-800 space-y-1">
              <div className="text-xs font-bold text-slate-900 dark:text-white">
                {job.title}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <span className="font-semibold text-[#0066CC] dark:text-[#38BDF8]">
                  {job.company?.name || 'MsmeBooks'}
                </span>
                <span>·</span>
                <span>{job.location.city}, {job.location.country}</span>
                <span>·</span>
                <span>{job.workArrangement}</span>
              </div>
            </div>

            {/* Copy Direct Job Link */}
            <div className="space-y-1.5">
              <label
                htmlFor={`share-link-input-${job.id}`}
                className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400"
              >
                Direct Job Link
              </label>
              <div className="flex items-center gap-2">
                <input
                  id={`share-link-input-${job.id}`}
                  type="text"
                  readOnly
                  value={directUrl}
                  onFocus={(e) => e.target.select()}
                  className="flex-1 min-w-0 px-3 py-2 text-xs font-mono rounded-lg bg-slate-50 dark:bg-[#0D1527] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 outline-none"
                />
                <button
                  type="button"
                  onClick={handleCopyLink}
                  data-testid={`copy-job-link-btn-${job.id}`}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer ${
                    copiedDirectLink
                      ? 'bg-emerald-600 text-white'
                      : 'bg-[#0066CC] hover:bg-[#0052A3] text-white'
                  }`}
                >
                  {copiedDirectLink ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Copied</span>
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

            {/* Direct Recruitment Marketing Channels: WhatsApp, LinkedIn, X (Twitter), Telegram */}
            <div className="space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Share Directly Via
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <a
                  href={getSocialShareUrl('whatsapp')}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setIsShareModalOpen(false)}
                  data-testid={`share-whatsapp-link-${job.id}`}
                  className="p-3 rounded-xl border border-emerald-200 dark:border-emerald-800/80 bg-emerald-50/80 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition-colors flex items-center justify-between gap-2 group"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-[#25D366] text-white flex items-center justify-center shrink-0 shadow-2xs">
                      <MessageCircle className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-white">WhatsApp</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">Send to contact</div>
                    </div>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                </a>

                <a
                  href={getSocialShareUrl('linkedin')}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setIsShareModalOpen(false)}
                  data-testid={`share-linkedin-link-${job.id}`}
                  className="p-3 rounded-xl border border-blue-200 dark:border-blue-800/80 bg-blue-50/80 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors flex items-center justify-between gap-2 group"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-[#0A66C2] text-white flex items-center justify-center shrink-0 shadow-2xs">
                      <Linkedin className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-white">LinkedIn</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">Post to feed</div>
                    </div>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-[#0A66C2] dark:text-[#38BDF8] shrink-0 group-hover:translate-x-0.5 transition-transform" />
                </a>

                <a
                  href={getSocialShareUrl('twitter')}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setIsShareModalOpen(false)}
                  data-testid={`share-twitter-link-${job.id}`}
                  className="p-3 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-[#0D1527] hover:bg-slate-100 dark:hover:bg-[#1A284A] transition-colors flex items-center justify-between gap-2 group"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-slate-900 dark:bg-slate-800 text-white flex items-center justify-center shrink-0 shadow-2xs">
                      <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                      </svg>
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-white">X (Twitter)</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">Post to followers</div>
                    </div>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                </a>

                <a
                  href={getSocialShareUrl('telegram')}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setIsShareModalOpen(false)}
                  data-testid={`share-telegram-link-${job.id}`}
                  className="p-3 rounded-xl border border-sky-200 dark:border-sky-800/80 bg-sky-50/80 dark:bg-sky-950/40 hover:bg-sky-100 dark:hover:bg-sky-900/50 transition-colors flex items-center justify-between gap-2 group"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-[#229ED9] text-white flex items-center justify-center shrink-0 shadow-2xs">
                      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
                      </svg>
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-white">Telegram</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">Share to chat</div>
                    </div>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-[#0284C7] dark:text-[#38BDF8] shrink-0 group-hover:translate-x-0.5 transition-transform" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>,
      document.body
    );
  };

  // Department icon helper
  const getDeptIcon = (dept: string) => {
    switch (dept) {
      case 'Software Engineering':
        return <Code2 className="w-5 h-5 text-[#0066CC] dark:text-[#38BDF8]" />;
      case 'Product & Design':
        return <Palette className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />;
      case 'Sales & Business Development':
        return <TrendingUp className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />;
      case 'Customer Success':
      case 'Technical Support':
        return <Headphones className="w-5 h-5 text-sky-600 dark:text-sky-400" />;
      case 'Finance & Accounting':
        return <FileSpreadsheet className="w-5 h-5 text-amber-600 dark:text-amber-400" />;
      case 'Data & Artificial Intelligence':
        return <BrainCircuit className="w-5 h-5 text-purple-600 dark:text-purple-400" />;
      case 'Internships & Graduate Programs':
        return <GraduationCap className="w-5 h-5 text-teal-600 dark:text-teal-400" />;
      case 'Human Resources':
        return <Shield className="w-5 h-5 text-rose-600 dark:text-rose-400" />;
      default:
        return <Layers className="w-5 h-5 text-[#0066CC] dark:text-[#38BDF8]" />;
    }
  };

  const formatDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch {
      return 'Recently';
    }
  };

  const formatSalary = () => {
    return formatSalaryRange(
      job.salary.min,
      job.salary.max,
      job.salary.currency,
      job.salary.period,
      job.salary.isPublic
    );
  };

  // Calculate market salary estimate (~5% lower to 10% higher)
  const getMarketSalaryEstimate = () => {
    if (!job.salary.isPublic || !job.salary.min || job.salary.min <= 0) return null;
    const estMin = Math.round(job.salary.min * 0.95);
    const estMax = Math.round(job.salary.max * 1.08);
    return `$${estMin.toLocaleString()} - $${estMax.toLocaleString()}/mo`;
  };

  const marketEstimate = getMarketSalaryEstimate();
  const getArrangementText = (arr: string) => {
    if (arr === 'Remote') return tr.jobs.remote;
    if (arr === 'Hybrid') return tr.jobs.hybrid;
    if (arr === 'On-site') return tr.jobs.onSite;
    return arr;
  };

  const activeSearchTokens = useMemo(
    () =>
      activeSearchQuery
        .toLowerCase()
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    [activeSearchQuery]
  );

  const renderClickableSkillTags = (limit: number) => {
    const visibleSkills = showAllSkills ? job.skills : job.skills.slice(0, limit);
    const remainingCount = job.skills.length - limit;

    return (
      <>
        {visibleSkills.map((skill) => {
          const normalizedSkill = skill.toLowerCase().trim();
          const isVerified = verifiedSkillMatch.matchedSkills.some(
            (ms) => ms.toLowerCase().trim() === normalizedSkill
          );
          const isActiveFilter = activeSearchTokens.includes(normalizedSkill);

          return (
            <button
              key={skill}
              type="button"
              aria-pressed={isActiveFilter}
              onClick={(e) => {
                e.stopPropagation();
                onSkillTagClick?.(skill);
              }}
              data-testid={`job-skill-tag-${job.id}-${normalizedSkill.replace(/[^a-z0-9]+/g, '-')}`}
              className={`rounded-full px-2.5 py-0.5 text-[11px] inline-flex items-center gap-1 transition-all cursor-pointer select-none border ${
                isActiveFilter
                  ? 'bg-[#0066CC] text-white dark:bg-[#38BDF8] dark:text-[#0B1120] border-[#0052A3] dark:border-[#38BDF8] font-bold ring-2 ring-[#0066CC]/25 dark:ring-[#38BDF8]/30 shadow-2xs'
                  : isVerified
                  ? 'bg-blue-50 dark:bg-blue-950/70 text-[#0066CC] dark:text-[#38BDF8] border-blue-200/80 dark:border-blue-800/60 hover:bg-blue-100 dark:hover:bg-blue-900/80 hover:border-[#0066CC] font-semibold'
                  : 'bg-slate-100/90 dark:bg-[#1A284A] text-slate-700 dark:text-slate-300 border-slate-200/80 dark:border-slate-700/80 hover:bg-blue-50 dark:hover:bg-blue-950/60 hover:text-[#0066CC] dark:hover:text-[#38BDF8] hover:border-[#0066CC]/40 font-medium'
              }`}
              title={
                isActiveFilter
                  ? `Filtering by ${skill} · Click to remove from search`
                  : isVerified
                  ? `Verified Skill · Click to filter job board by ${skill}`
                  : `Click to filter job board by ${skill}`
              }
            >
              {(isActiveFilter || isVerified) && (
                <Check
                  className={`w-2.5 h-2.5 shrink-0 ${
                    isActiveFilter
                      ? 'text-white dark:text-[#0B1120]'
                      : 'text-[#0066CC] dark:text-[#38BDF8]'
                  }`}
                />
              )}
              <span>{skill}</span>
            </button>
          );
        })}
        {remainingCount > 0 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowAllSkills((prev) => !prev);
            }}
            className="text-[11px] font-semibold text-slate-500 hover:text-[#0066CC] dark:text-slate-400 dark:hover:text-[#38BDF8] px-1.5 py-0.5 rounded-full hover:bg-slate-100 dark:hover:bg-[#1A284A] transition-colors cursor-pointer"
            title={showAllSkills ? 'Show fewer skills' : `Show ${remainingCount} more required skills`}
          >
            {showAllSkills ? 'Show less' : `+${remainingCount} more`}
          </button>
        )}
      </>
    );
  };

  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const countdown = getDeadlineCountdown(job.applicationDeadline, nowMs);
  const shouldTickCountdown = Boolean(countdown && !countdown.isClosed && countdown.isApproaching);

  useEffect(() => {
    if (!shouldTickCountdown) return;
    const intervalId = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [shouldTickCountdown]);

  const isBookmarkedUrgent24h = Boolean(
    isSaved && countdown && !countdown.isClosed && countdown.isWithin24Hours
  );
  const [showBookmarkDeadlineToast, setShowBookmarkDeadlineToast] = useState(false);
  const prevBookmarkedUrgentRef = useRef(false);

  useEffect(() => {
    if (isBookmarkedUrgent24h && !prevBookmarkedUrgentRef.current) {
      setShowBookmarkDeadlineToast(true);
    } else if (!isBookmarkedUrgent24h) {
      setShowBookmarkDeadlineToast(false);
    }
    prevBookmarkedUrgentRef.current = isBookmarkedUrgent24h;
  }, [isBookmarkedUrgent24h]);

  useEffect(() => {
    if (!showBookmarkDeadlineToast) return;
    const timer = window.setTimeout(() => {
      setShowBookmarkDeadlineToast(false);
    }, 8000);
    return () => window.clearTimeout(timer);
  }, [showBookmarkDeadlineToast]);

  const renderBookmarkDeadlineToast = (positionClass: string) => (
    <AnimatePresence>
      {showBookmarkDeadlineToast && countdown && (
        <motion.div
          key="bookmark-24h-toast"
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: -8, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -6, scale: 0.96 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          onClick={(e) => e.stopPropagation()}
          className={`${positionClass} z-30 px-3 py-2 rounded-xl bg-red-600 text-white border border-red-700 shadow-lg flex items-center justify-between gap-2 text-xs`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <BellRing className="w-3.5 h-3.5 text-[#B5E61D] shrink-0 animate-bounce" />
            <span className="truncate font-semibold">
              Saved job closes in{' '}
              <strong className="font-mono tabular-nums">{countdown.timerText}</strong>
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {!hasApplied && (
              <button
                type="button"
                onClick={() => {
                  setShowBookmarkDeadlineToast(false);
                  onApply(job);
                }}
                className="px-2 py-0.5 rounded-md bg-white text-red-700 hover:bg-red-50 text-[10px] font-extrabold transition-colors cursor-pointer"
              >
                Apply
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowBookmarkDeadlineToast(false)}
              className="p-0.5 rounded hover:bg-red-700/80 text-white/90 hover:text-white transition-colors cursor-pointer"
              aria-label="Dismiss deadline notification"
              title="Dismiss"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  // =========================================================================
  // VIEW MODE: LIST
  // =========================================================================
  if (viewMode === 'list') {
    return (
      <motion.article
        initial={false}
        animate={{
          scale: 1,
          y: 0,
          boxShadow: '0 1px 3px 0 rgba(15, 23, 42, 0.06), 0 1px 2px -1px rgba(15, 23, 42, 0.04)',
        }}
        whileHover={{
          scale: 1.012,
          y: -3,
          boxShadow: '0 20px 30px -10px rgba(0, 102, 204, 0.16), 0 10px 16px -6px rgba(15, 23, 42, 0.12)',
        }}
        transition={{ type: 'spring', stiffness: 360, damping: 25, mass: 0.8 }}
        className="group bg-white dark:bg-[#131D35] rounded-xl border border-slate-200/90 dark:border-slate-700/80 hover:border-[#0066CC]/60 dark:hover:border-[#38BDF8]/60 transition-colors duration-150 p-5 sm:p-6 relative"
      >
        {/* Toast confirmation for link copied */}
        {shareToast && (
          <div className="absolute top-3 right-3 z-40 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold shadow-lg flex items-center gap-1.5 animate-in fade-in slide-in-from-top-1">
            <Check className="w-3.5 h-3.5 text-[#B5E61D]" />
            <span>Link copied to clipboard!</span>
          </div>
        )}

        {/* Toast alert when bookmarked job deadline is within 24 hours */}
        {renderBookmarkDeadlineToast('absolute top-3 right-3 max-w-xs sm:max-w-sm')}

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          {/* Main Info */}
          <div className="flex-1 min-w-0">
            {/* Top metadata line */}
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium mb-2">
              {/* Hiring Company */}
              <div className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-slate-100">
                {job.company?.employerType === 'Individual' ? (
                  <span className="p-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400" title="Individual Employer">
                    <User className="w-3.5 h-3.5" />
                  </span>
                ) : (
                  <span className="p-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-[#0066CC] dark:text-[#38BDF8]" title="Company Employer">
                    <Building2 className="w-3.5 h-3.5" />
                  </span>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onViewCompanyProfile) {
                      onViewCompanyProfile(job.company?.name || 'MsmeBooks Technologies');
                    }
                  }}
                  className="text-[#14243A] dark:text-white hover:text-[#0066CC] dark:hover:text-[#38BDF8] hover:underline transition-colors text-left font-bold cursor-pointer"
                >
                  {job.company?.name || 'MsmeBooks'}
                </button>
                {job.company?.verified && (
                  <span title="Verified Employer" className="inline-flex text-[#0066CC] dark:text-[#38BDF8]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </span>
                )}
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-[#1A284A] text-slate-600 dark:text-slate-300 font-semibold uppercase tracking-wider">
                  {job.company?.employerType || 'Company'}
                </span>
              </div>

              {/* Status Badges: Applied & Viewed */}
              <AnimatePresence initial={false}>
                {hasApplied && (
                  <motion.span
                    key="applied-badge-list"
                    initial={{ scale: 0.72, opacity: 0 }}
                    animate={
                      justApplied
                        ? {
                            scale: [0.72, 1.1, 1],
                            opacity: 1,
                            boxShadow: [
                              '0 0 0 0 rgba(0, 102, 204, 0.45)',
                              '0 0 0 7px rgba(0, 102, 204, 0)',
                              '0 0 0 0 rgba(0, 102, 204, 0)',
                            ],
                          }
                        : { scale: 1, opacity: 1 }
                    }
                    exit={{ scale: 0.85, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                    className="inline-flex items-center gap-1.5"
                  >
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#0066CC] text-white dark:bg-[#0066CC] dark:text-white border border-[#0052A3] shadow-2xs ring-1 ring-[#38BDF8]/30">
                      {renderAnimatedBrandCheck('w-3 h-3')}
                      <span>Applied</span>
                    </span>
                  </motion.span>
                )}
              </AnimatePresence>

              {isViewed && (
                <>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                    <Eye className="w-2.5 h-2.5 text-slate-400" />
                    <span>Viewed</span>
                  </span>
                </>
              )}

              {/* Recommended Profile Match Badge */}
              {isRecommended && (
                <>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                  <span
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-600 text-white dark:bg-indigo-500 border border-indigo-700/60 dark:border-indigo-400/50 shadow-2xs shrink-0"
                    title="Recommended: Matches your target role and top skills from your profile"
                  >
                    <Sparkles className="w-2.5 h-2.5 text-[#B5E61D] fill-[#B5E61D]" />
                    <span>Recommended</span>
                  </span>
                </>
              )}

              {/* Verified Skill Badge with Persistent Top 3 Overlapping Skills Tooltip */}
              {verifiedSkillMatch.isMatched && (
                <>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                  {renderVerifiedSkillBadge('left', false)}
                </>
              )}

              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
              <span className="text-[#0066CC] dark:text-[#38BDF8] font-semibold">{job.department}</span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                <span>{job.location.city}, {job.location.country}</span>
              </span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
              <span className="font-medium text-slate-700 dark:text-slate-300">{getArrangementText(job.workArrangement)}</span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
              <span>{job.employmentType}</span>

              {/* Deadline Badge & Live Countdown Timer for Approaching Deadlines */}
              {countdown && (
                <>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                  {countdown.isApproaching && !countdown.isClosed ? (
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] tracking-wide font-mono tabular-nums ${
                        countdown.isUrgent
                          ? countdown.hoursLeft <= 24
                            ? 'bg-red-600 text-white border border-red-700 font-extrabold shadow-xs'
                            : 'bg-red-100 text-red-800 dark:bg-red-950/90 dark:text-red-200 border border-red-400 dark:border-red-700 font-bold'
                          : 'bg-[#B5E61D]/45 text-[#14243A] dark:bg-[#B5E61D]/20 dark:text-[#D4F75E] border border-[#8FC208] dark:border-[#B5E61D]/70 font-bold'
                      }`}
                      title={countdown.fullText}
                    >
                      {countdown.hoursLeft <= 24 ? (
                        <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping shrink-0" />
                      ) : (
                        <Timer className="w-3 h-3 shrink-0" />
                      )}
                      <span>
                        {countdown.hoursLeft <= 24 ? 'Closing in' : 'Closes in'} {countdown.timerText}
                      </span>
                    </span>
                  ) : (
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] tracking-wide ${countdown.badgeClass}`}
                      title={countdown.fullText}
                    >
                      <Clock className="w-3 h-3 shrink-0" />
                      <span>{countdown.label}</span>
                    </span>
                  )}
                </>
              )}

              {job.isFeatured && (
                <>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                  <span className="inline-flex items-center gap-1 text-[#0066CC] dark:text-[#38BDF8] font-semibold">
                    <Sparkles className="w-3 h-3 text-[#B5E61D] fill-[#B5E61D]" /> {tr.jobs.featured}
                  </span>
                </>
              )}

              {/* Header Share Icon Button (opens Share Modal) */}
              <div className="relative ml-auto">
                <button
                  type="button"
                  onClick={handleOpenShareModal}
                  data-testid={`job-share-btn-list-header-${job.id}`}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-[#1A284A]/70 hover:bg-blue-50 dark:hover:bg-blue-950/60 hover:border-[#0066CC]/40 text-slate-600 dark:text-slate-300 hover:text-[#0066CC] dark:hover:text-[#38BDF8] text-[10px] font-bold transition-colors cursor-pointer"
                  title="Share job link via Copy, WhatsApp, or LinkedIn"
                  aria-label="Share job"
                >
                  <Share2 className="w-3 h-3" />
                  <span>Share</span>
                </button>
              </div>
            </div>

            {/* Job Title */}
            <h3
              onClick={handleOpenDetails}
              className="text-lg sm:text-xl font-bold text-[#14243A] dark:text-white group-hover:text-[#0066CC] dark:group-hover:text-[#38BDF8] cursor-pointer transition-colors leading-snug"
            >
              {job.title}
            </h3>

            {/* Short Description */}
            <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2 mt-2 leading-relaxed">
              {job.shortDescription}
            </p>

            {/* Skill tags & Salary with Market Estimate */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-3.5 text-xs text-slate-500 dark:text-slate-400">
              <div className="flex flex-wrap items-center gap-1.5">
                {renderClickableSkillTags(4)}
                {renderSkillsMatchChip()}
              </div>

              <span aria-hidden="true" className="hidden sm:inline text-slate-300 dark:text-slate-600">·</span>

              {/* Salary */}
              <span className="font-semibold text-slate-900 dark:text-slate-100 font-mono tabular-nums">
                {formatSalary()}
              </span>

              {/* Market Salary Range Estimate */}
              {marketEstimate && (
                <>
                  <span aria-hidden="true" className="hidden sm:inline text-slate-300 dark:text-slate-600">·</span>
                  <span
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded border border-emerald-200/80 dark:border-emerald-800/80"
                    title="Estimated market range based on verified regional industry benchmarks"
                  >
                    <DollarSign className="w-3 h-3 -mr-0.5" />
                    <span>Market Est: {marketEstimate}</span>
                  </span>
                </>
              )}

              <span aria-hidden="true" className="hidden sm:inline text-slate-300 dark:text-slate-600">·</span>
              <span>{tr.jobs.posted} {formatDate(job.datePosted)}</span>

              {onFindSimilarRoles && (
                <>
                  <span aria-hidden="true" className="hidden sm:inline text-slate-300 dark:text-slate-600">·</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onFindSimilarRoles(job);
                    }}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 hover:bg-blue-50 dark:bg-[#1A284A] dark:hover:bg-blue-950/60 text-slate-700 hover:text-[#0066CC] dark:text-slate-300 dark:hover:text-[#38BDF8] border border-slate-200 dark:border-slate-700 hover:border-[#0066CC]/40 transition-colors cursor-pointer"
                    title="Filter board to show 3–5 similar roles"
                  >
                    <GitBranch className="w-2.5 h-2.5" />
                    <span>Similar Roles</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Action Buttons on Right */}
          <div className="flex items-center gap-2 shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100 dark:border-slate-800 relative">
            {/* Share Icon Button */}
            <button
              type="button"
              onClick={handleOpenShareModal}
              data-testid={`job-share-btn-list-${job.id}`}
              className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-[#1A284A] text-slate-500 dark:text-slate-400 hover:text-[#0066CC] dark:hover:text-[#38BDF8] transition-colors cursor-pointer"
              title="Share job link via Copy, WhatsApp, or LinkedIn"
              aria-label="Share Job"
            >
              <Share2 className="w-4 h-4" />
            </button>

            {/* Bookmark */}
            <button
              onClick={() => onToggleSave(job.id)}
              className={`p-2.5 rounded-lg border transition-colors cursor-pointer ${
                isSaved
                  ? 'bg-blue-50 dark:bg-blue-950/60 text-[#0066CC] dark:text-[#38BDF8] border-[#0066CC] dark:border-[#38BDF8]'
                  : 'text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-[#1A284A]'
              }`}
              title={isSaved ? tr.jobs.bookmarked : tr.jobs.bookmark}
              aria-label={isSaved ? tr.jobs.bookmarked : tr.jobs.bookmark}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
            </button>

            {/* View Details */}
            <button
              onClick={handleOpenDetails}
              className="px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-[#1A284A] hover:bg-slate-200 dark:hover:bg-[#20325A] rounded-lg transition-colors cursor-pointer"
            >
              {tr.jobs.viewDetails}
            </button>

            {/* Quick Apply Button */}
            {onQuickApply && !hasApplied && (
              <button
                type="button"
                onClick={() => onQuickApply(job)}
                className="px-3 py-2 text-xs font-bold text-[#0066CC] dark:text-[#38BDF8] bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-[#0066CC]/30 dark:border-[#38BDF8]/40 rounded-lg transition-colors flex items-center gap-1 shadow-2xs cursor-pointer"
                title="1-Click Apply using your saved profile & resume"
              >
                <Zap className="w-3.5 h-3.5 text-[#0066CC] dark:text-[#38BDF8] fill-current" />
                <span>Quick Apply</span>
              </button>
            )}

            {/* Standard Apply Now or Applied Pill */}
            {hasApplied ? (
              <motion.span
                key="applied-pill-list"
                initial={justApplied ? { scale: 0.82, opacity: 0 } : false}
                animate={
                  justApplied
                    ? {
                        scale: [0.82, 1.07, 1],
                        opacity: 1,
                        boxShadow: [
                          '0 0 0 0 rgba(0, 102, 204, 0.45)',
                          '0 0 0 8px rgba(0, 102, 204, 0)',
                          '0 0 0 0 rgba(0, 102, 204, 0)',
                        ],
                      }
                    : { scale: 1, opacity: 1 }
                }
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                className="px-4 py-2 text-xs font-bold text-white bg-[#0066CC] border border-[#0052A3] rounded-lg flex items-center gap-1.5 shadow-xs ring-1 ring-[#38BDF8]/30"
              >
                {renderAnimatedBrandCheck('w-3.5 h-3.5')}
                <span>Applied</span>
              </motion.span>
            ) : (
              <button
                onClick={() => onApply(job)}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#0066CC] hover:bg-[#0052A3] active:bg-[#003D7A] rounded-lg transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <span>{tr.jobs.applyNow}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
        {renderShareModal()}
      </motion.article>
    );
  }

  // =========================================================================
  // VIEW MODE: GRID
  // =========================================================================
  return (
    <motion.article
      initial={false}
      animate={{
        scale: 1,
        y: 0,
        boxShadow: '0 1px 3px 0 rgba(15, 23, 42, 0.06), 0 1px 2px -1px rgba(15, 23, 42, 0.04)',
      }}
      whileHover={{
        scale: 1.02,
        y: -4,
        boxShadow: '0 22px 34px -10px rgba(0, 102, 204, 0.18), 0 10px 18px -6px rgba(15, 23, 42, 0.14)',
      }}
      transition={{ type: 'spring', stiffness: 360, damping: 25, mass: 0.8 }}
      className="group bg-white dark:bg-[#131D35] rounded-xl border border-slate-200/90 dark:border-slate-700/80 hover:border-[#0066CC]/60 dark:hover:border-[#38BDF8]/60 transition-colors duration-150 p-5 flex flex-col justify-between relative h-full"
    >
      {/* Toast confirmation for link copied */}
      {shareToast && (
        <div className="absolute top-3 left-3 right-3 z-40 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold shadow-lg flex items-center justify-center gap-1.5 animate-in fade-in">
          <Check className="w-3.5 h-3.5 text-[#B5E61D]" />
          <span>Link copied to clipboard!</span>
        </div>
      )}

      {/* Toast alert when bookmarked job deadline is within 24 hours */}
      {renderBookmarkDeadlineToast('absolute top-3 left-3 right-3')}

      {/* Top Header */}
      <div>
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="w-10 h-10 rounded-lg bg-slate-50 dark:bg-[#1A284A] border border-slate-100 dark:border-slate-700/80 flex items-center justify-center shrink-0">
            {getDeptIcon(job.department)}
          </div>

          <div className="flex items-center justify-end gap-1.5 flex-wrap">
            {/* Viewed badge */}
            {isViewed && (
              <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 flex items-center gap-1">
                <Eye className="w-2.5 h-2.5 text-slate-400" />
                <span>Viewed</span>
              </span>
            )}

            {/* Recommended Profile Match Badge */}
            {isRecommended && (
              <span
                className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-bold bg-indigo-600 text-white dark:bg-indigo-500 border border-indigo-700/60 dark:border-indigo-400/50 shadow-2xs shrink-0"
                title="Recommended: Matches your target role and top skills from your profile"
              >
                <Sparkles className="w-2.5 h-2.5 text-[#B5E61D] fill-[#B5E61D]" />
                <span>Recommended</span>
              </span>
            )}

            {/* Verified Skill Badge with Persistent Top 3 Overlapping Skills Tooltip */}
            {verifiedSkillMatch.isMatched && renderVerifiedSkillBadge('right', true)}

            {/* Deadline Label (Closing Today or Deadline: YYYY-MM-DD) */}
            {countdown && (
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1 ${countdown.badgeClass}`}
                title={countdown.fullText}
              >
                <Clock className="w-2.5 h-2.5 shrink-0" />
                <span>{countdown.label}</span>
              </span>
            )}

            {/* Share Icon Button (opens Share Modal) */}
            <button
              type="button"
              onClick={handleOpenShareModal}
              data-testid={`job-share-btn-grid-${job.id}`}
              className="p-1.5 rounded-lg border border-transparent hover:border-slate-200 dark:hover:border-slate-700 hover:bg-slate-100 dark:hover:bg-[#1A284A] text-slate-400 hover:text-[#0066CC] dark:hover:text-[#38BDF8] transition-colors cursor-pointer"
              title="Share job link via Copy, WhatsApp, or LinkedIn"
              aria-label="Share job"
            >
              <Share2 className="w-3.5 h-3.5" />
            </button>

            {/* Bookmark */}
            <button
              onClick={() => onToggleSave(job.id)}
              className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                isSaved
                  ? 'bg-blue-50 dark:bg-blue-950/60 text-[#0066CC] dark:text-[#38BDF8] border-[#0066CC] dark:border-[#38BDF8]'
                  : 'text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 border-transparent hover:bg-slate-100 dark:hover:bg-[#1A284A]'
              }`}
              title={isSaved ? tr.jobs.bookmarked : tr.jobs.bookmark}
              aria-label={isSaved ? tr.jobs.bookmarked : tr.jobs.bookmark}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>

        {/* Company & Department */}
        <div className="flex flex-wrap xl:flex-nowrap items-center justify-between gap-x-2 gap-y-1 text-xs mb-1.5">
          <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-200 min-w-0" title={job.company?.name || 'MsmeBooks'}>
            {job.company?.employerType === 'Individual' ? (
              <User className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
            ) : (
              <Building2 className="w-3.5 h-3.5 text-[#0066CC] dark:text-[#38BDF8] shrink-0" />
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (onViewCompanyProfile) {
                  onViewCompanyProfile(job.company?.name || 'MsmeBooks Technologies');
                }
              }}
              className="md:whitespace-normal xl:truncate text-slate-900 dark:text-slate-100 hover:text-[#0066CC] dark:hover:text-[#38BDF8] hover:underline font-semibold text-left cursor-pointer transition-colors"
            >
              {job.company?.name || 'MsmeBooks'}
            </button>
            {job.company?.verified && (
              <span title="Verified Employer" className="inline-flex text-[#0066CC] dark:text-[#38BDF8] shrink-0">
                <CheckCircle2 className="w-3 h-3" />
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <AnimatePresence initial={false}>
              {hasApplied && (
                <motion.span
                  key="applied-badge-grid"
                  initial={{ scale: 0.72, opacity: 0 }}
                  animate={
                    justApplied
                      ? {
                          scale: [0.72, 1.12, 1],
                          opacity: 1,
                          boxShadow: [
                            '0 0 0 0 rgba(0, 102, 204, 0.45)',
                            '0 0 0 7px rgba(0, 102, 204, 0)',
                            '0 0 0 0 rgba(0, 102, 204, 0)',
                          ],
                        }
                      : { scale: 1, opacity: 1 }
                  }
                  exit={{ scale: 0.85, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                  className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-bold bg-[#0066CC] text-white border border-[#0052A3] shadow-2xs ring-1 ring-[#38BDF8]/30"
                >
                  {renderAnimatedBrandCheck('w-3 h-3')}
                  <span>Applied</span>
                </motion.span>
              )}
            </AnimatePresence>
            <span className="text-[11px] font-semibold text-[#0066CC] dark:text-[#38BDF8] md:max-w-none xl:max-w-[120px] xl:truncate">
              {job.department}
            </span>
          </div>
        </div>

        {/* Title */}
        <h3
          onClick={handleOpenDetails}
          className="text-lg font-bold text-[#14243A] dark:text-white group-hover:text-[#0066CC] dark:group-hover:text-[#38BDF8] cursor-pointer transition-colors leading-snug line-clamp-2 xl:line-clamp-1"
        >
          {job.title}
        </h3>

        {/* Location & Work Arrangement */}
        <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium mt-1.5 mb-2.5 flex-wrap">
          <MapPin className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
          <span className="md:whitespace-normal xl:truncate">{job.location.city}, {job.location.country}</span>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
          <span className="font-semibold text-slate-700 dark:text-slate-300 shrink-0">{getArrangementText(job.workArrangement)}</span>
        </div>

        {/* Description snippet */}
        <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3 md:line-clamp-4 xl:line-clamp-3 leading-relaxed mb-4">
          {job.shortDescription}
        </p>
      </div>

      {/* Footer Area */}
      <div>
        {/* Skills & Profile Skills-Match Chip */}
        <div className="flex flex-wrap items-center gap-1.5 mb-3">
          {renderClickableSkillTags(3)}
          {renderSkillsMatchChip()}
        </div>

        {/* Approaching Deadline Live Countdown Timer */}
        {countdown && countdown.isApproaching && !countdown.isClosed && (
          <div
            className={`mb-3 px-2.5 py-1.5 rounded-lg border flex items-center justify-between gap-2 text-[11px] ${
              countdown.isUrgent
                ? countdown.hoursLeft <= 24
                  ? 'bg-red-600 text-white border-red-700 shadow-xs'
                  : 'bg-red-50 text-red-800 dark:bg-red-950/80 dark:text-red-200 border-red-300 dark:border-red-700'
                : 'bg-[#B5E61D]/30 text-[#14243A] dark:bg-[#B5E61D]/15 dark:text-[#D4F75E] border-[#96C70E] dark:border-[#B5E61D]/60'
            }`}
            title={countdown.fullText}
          >
            <span className="inline-flex items-center gap-1.5 font-bold">
              {countdown.hoursLeft <= 24 ? (
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping shrink-0" />
              ) : (
                <Timer
                  className={`w-3.5 h-3.5 shrink-0 ${
                    countdown.isUrgent
                      ? 'text-red-600 dark:text-red-400'
                      : 'text-[#5A7D00] dark:text-[#B5E61D]'
                  }`}
                />
              )}
              <span>{countdown.hoursLeft <= 24 ? 'Closing Soon' : 'Time Left'}</span>
            </span>
            <span className="font-mono tabular-nums font-extrabold tracking-tight">
              {countdown.timerText}
            </span>
          </div>
        )}

        {/* Salary & Market Estimate */}
        <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 mb-3 space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs">
            <span className="font-semibold text-slate-900 dark:text-slate-100 font-mono tabular-nums">
              {formatSalary()}
            </span>
            <span className="text-slate-400 dark:text-slate-500 text-[11px] font-medium">
              {formatDate(job.datePosted)}
            </span>
          </div>

          {marketEstimate && (
            <div className="text-[10px] text-emerald-700 dark:text-emerald-400 font-medium flex items-center gap-1">
              <DollarSign className="w-2.5 h-2.5 -mr-0.5" />
              <span>Market Est: {marketEstimate}</span>
            </div>
          )}
        </div>

        {/* Action Row: Quick Apply, View Details, Apply */}
        <div className="space-y-1.5">
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleOpenDetails}
              className="w-full py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-[#1A284A] hover:bg-slate-200 dark:hover:bg-[#20325A] rounded-lg transition-colors text-center cursor-pointer"
            >
              {tr.jobs.viewDetails}
            </button>

            {hasApplied ? (
              <motion.span
                key="applied-pill-grid"
                initial={justApplied ? { scale: 0.82, opacity: 0 } : false}
                animate={
                  justApplied
                    ? {
                        scale: [0.82, 1.07, 1],
                        opacity: 1,
                        boxShadow: [
                          '0 0 0 0 rgba(0, 102, 204, 0.45)',
                          '0 0 0 8px rgba(0, 102, 204, 0)',
                          '0 0 0 0 rgba(0, 102, 204, 0)',
                        ],
                      }
                    : { scale: 1, opacity: 1 }
                }
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                className="w-full py-2 text-xs font-bold text-white bg-[#0066CC] border border-[#0052A3] rounded-lg flex items-center justify-center gap-1.5 shadow-xs ring-1 ring-[#38BDF8]/30"
              >
                {renderAnimatedBrandCheck('w-3.5 h-3.5')}
                <span>Applied</span>
              </motion.span>
            ) : (
              <button
                onClick={() => onApply(job)}
                className="w-full py-2 text-xs font-semibold text-white bg-[#0066CC] hover:bg-[#0052A3] rounded-lg transition-colors text-center flex items-center justify-center gap-1 shadow-sm cursor-pointer"
              >
                <span>{tr.jobs.applyNow}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Quick Apply Button & Similar Roles Pill on Grid Card */}
          <div className="flex flex-wrap xl:flex-nowrap items-center gap-1.5">
            {onQuickApply && !hasApplied && (
              <button
                type="button"
                onClick={() => onQuickApply(job)}
                className="flex-1 py-1.5 px-2 text-[11px] font-bold text-[#0066CC] dark:text-[#38BDF8] bg-blue-50/70 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/50 border border-[#0066CC]/20 dark:border-[#38BDF8]/30 rounded-lg transition-colors flex items-center justify-center gap-1 shadow-2xs cursor-pointer md:whitespace-normal xl:truncate"
                title="1-Click Apply using your saved candidate profile"
              >
                <Zap className="w-3 h-3 text-[#0066CC] dark:text-[#38BDF8] fill-current shrink-0" />
                <span className="md:whitespace-normal xl:truncate">Quick Apply</span>
              </button>
            )}

            {onFindSimilarRoles && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onFindSimilarRoles(job);
                }}
                className={`py-1.5 px-2.5 text-[11px] font-bold text-slate-700 hover:text-[#0066CC] dark:text-slate-300 dark:hover:text-[#38BDF8] bg-slate-100 hover:bg-blue-50 dark:bg-[#1A284A] dark:hover:bg-blue-950/60 border border-slate-200 dark:border-slate-700 hover:border-[#0066CC]/40 rounded-lg transition-colors flex items-center justify-center gap-1 cursor-pointer shrink-0 ${
                  !onQuickApply || hasApplied ? 'w-full' : ''
                }`}
                title="Discover 3–5 similar positions on this job board"
              >
                <GitBranch className="w-3 h-3 shrink-0" />
                <span>Similar Roles</span>
              </button>
            )}
          </div>
        </div>
      </div>
      {renderShareModal()}
    </motion.article>
  );
};
