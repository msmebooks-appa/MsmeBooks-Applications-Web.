import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  TrendingUp,
  Award,
  AlertCircle,
  CheckCircle2,
  BookOpen,
  Sparkles,
  Filter,
  EyeOff,
} from 'lucide-react';

export interface CompetencyScore {
  dimension: string;
  score: number; // out of 5
}

export interface AnonymizedInterviewFeedbackItem {
  id: string;
  anonymousPanelId: string;
  roleTitle: string;
  industryTrack: string;
  stage: 'Technical Screen' | 'System Design' | 'Final Loop';
  completedDate: string;
  overallScore: number;
  signal: 'Strong Hire Signal' | 'Advancing' | 'Growth Opportunity';
  competencies: CompetencyScore[];
  strengths: string[];
  improvements: string[];
  actionableTip: string;
  practiceTopic: string;
}

const ANONYMIZED_FEEDBACK_REPORTS: AnonymizedInterviewFeedbackItem[] = [
  {
    id: 'anon-fb-1',
    anonymousPanelId: 'Anonymous Technical Panel · Ref #AN-4821',
    roleTitle: 'Senior Full-Stack Engineer',
    industryTrack: 'FinTech & Cloud POS',
    stage: 'System Design',
    completedDate: 'Nov 18, 2026',
    overallScore: 4.4,
    signal: 'Strong Hire Signal',
    competencies: [
      { dimension: 'Architecture & Scalability', score: 4.7 },
      { dimension: 'Problem Decomposition', score: 4.5 },
      { dimension: 'Communication Clarity', score: 4.4 },
      { dimension: 'Database & Consistency Trade-offs', score: 3.9 },
    ],
    strengths: [
      'Structured the payment webhook retry queue clearly with idempotency keys and exponential backoff.',
      'Proactively raised observability, dead-letter queues, and regional failover scenarios before prompted.',
    ],
    improvements: [
      'Quantify peak read/write QPS and storage growth assumptions earlier in the estimation step.',
      'Compare eventual consistency vs. two-phase locking explicitly when handling multi-currency ledger entries.',
    ],
    actionableTip: 'Open system design rounds with a 90-second back-of-the-envelope capacity check before drawing services.',
    practiceTopic: 'Designing idempotent high-throughput payment ledger systems and handling database contention',
  },
  {
    id: 'anon-fb-2',
    anonymousPanelId: 'Anonymous Engineering Reviewer · Ref #AN-3914',
    roleTitle: 'Lead Cloud Infrastructure Engineer',
    industryTrack: 'Digital Banking',
    stage: 'Technical Screen',
    completedDate: 'Nov 10, 2026',
    overallScore: 4.1,
    signal: 'Advancing',
    competencies: [
      { dimension: 'Debugging & Root-Cause Analysis', score: 4.6 },
      { dimension: 'Code Quality & Edge Cases', score: 4.2 },
      { dimension: 'Execution Pacing', score: 3.7 },
      { dimension: 'Communication Clarity', score: 4.0 },
    ],
    strengths: [
      'Diagnosed race condition in concurrent job workers rapidly and wrote clean, type-safe TypeScript.',
      'Verified boundary inputs and null guards unprompted while walking through test cases.',
    ],
    improvements: [
      'Leave 5–7 minutes at the end to walk through time/space complexity and optimize memory allocations.',
      'Narrate initial brute-force trade-offs briefly before jumping straight into the optimized implementation.',
    ],
    actionableTip: 'Time-box problem exploration to 4 minutes and confirm constraints verbally with the interviewer.',
    practiceTopic: 'Explaining technical trade-offs clearly under time pressure during live coding screens',
  },
  {
    id: 'anon-fb-3',
    anonymousPanelId: 'Anonymous Hiring Committee · Ref #AN-2709',
    roleTitle: 'Staff Platform Architect',
    industryTrack: 'Pan-African Commerce',
    stage: 'Final Loop',
    completedDate: 'Oct 29, 2026',
    overallScore: 3.8,
    signal: 'Growth Opportunity',
    competencies: [
      { dimension: 'Technical Depth', score: 4.5 },
      { dimension: 'Cross-Team Influence', score: 3.8 },
      { dimension: 'STAR Behavioral Framing', score: 3.3 },
      { dimension: 'Business Impact Metrics', score: 3.6 },
    ],
    strengths: [
      'Deep hands-on credibility across microservices reliability, CI/CD pipelines, and mentoring junior engineers.',
      'Clear ownership mindset when discussing past production incidents.',
    ],
    improvements: [
      'Separate personal decisions ("I led / I proposed") from team actions ("we built") during executive behavioral stories.',
      'Close each story with measurable business impact (revenue saved, latency reduced %, or onboarding time cut).',
    ],
    actionableTip: 'Use the STAR framework to keep situation setup under 20% and emphasize quantifiable Results.',
    practiceTopic: 'Behavioral leadership storytelling using quantified STAR outcomes for Staff-level loops',
  },
];

interface InterviewFeedbackPanelProps {
  onOpenInterviewPrep?: () => void;
  onOpenMockInterview?: (question?: string) => void;
}

export const InterviewFeedbackPanel: React.FC<InterviewFeedbackPanelProps> = ({
  onOpenInterviewPrep,
  onOpenMockInterview,
}) => {
  const [stageFilter, setStageFilter] = useState<'All' | 'Technical Screen' | 'System Design' | 'Final Loop'>('All');

  const filteredReports = useMemo(() => {
    if (stageFilter === 'All') return ANONYMIZED_FEEDBACK_REPORTS;
    return ANONYMIZED_FEEDBACK_REPORTS.filter((r) => r.stage === stageFilter);
  }, [stageFilter]);

  const summary = useMemo(() => {
    const avgScore =
      ANONYMIZED_FEEDBACK_REPORTS.reduce((sum, r) => sum + r.overallScore, 0) /
      ANONYMIZED_FEEDBACK_REPORTS.length;
    const allCompetencies = ANONYMIZED_FEEDBACK_REPORTS.flatMap((r) => r.competencies);
    const strongest = [...allCompetencies].sort((a, b) => b.score - a.score)[0];
    const focusArea = [...allCompetencies].sort((a, b) => a.score - b.score)[0];
    return {
      avgScore: avgScore.toFixed(1),
      count: ANONYMIZED_FEEDBACK_REPORTS.length,
      strongest,
      focusArea,
    };
  }, []);

  return (
    <div className="space-y-4" data-testid="interview-feedback-panel">
      {/* Privacy Banner + Performance Summary */}
      <div className="p-4 rounded-xl bg-gradient-to-br from-slate-50 via-blue-50/60 to-indigo-50/70 dark:from-[#0D1527] dark:via-[#111C36] dark:to-[#161F3E] border border-slate-200 dark:border-slate-700/80 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0066CC] dark:text-[#38BDF8]">
              <EyeOff className="w-4 h-4" />
              <span>Anonymized Recruiter Interview Feedback</span>
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
              Constructive, privacy-protected evaluations shared by hiring teams after completed rounds to sharpen your future applications.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-[#1A284A] border border-slate-200 dark:border-slate-700 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 shrink-0 self-start sm:self-center">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>Identities Anonymized</span>
          </span>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="p-3 rounded-lg bg-white dark:bg-[#0D1527] border border-slate-200 dark:border-slate-800">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <Award className="w-3 h-3 text-[#0066CC]" />
              <span>Avg Competency Score</span>
            </div>
            <div className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5 font-mono">
              {summary.avgScore} <span className="text-xs font-semibold text-slate-400">/ 5.0</span>
            </div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400">
              Across {summary.count} anonymized panels
            </div>
          </div>

          <div className="p-3 rounded-lg bg-white dark:bg-[#0D1527] border border-slate-200 dark:border-slate-800">
            <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              <span>Top Strength</span>
            </div>
            <div className="text-xs font-bold text-slate-900 dark:text-white mt-1 line-clamp-1">
              {summary.strongest?.dimension}
            </div>
            <div className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
              {summary.strongest?.score.toFixed(1)} / 5.0 rating
            </div>
          </div>

          <div className="p-3 rounded-lg bg-white dark:bg-[#0D1527] border border-slate-200 dark:border-slate-800">
            <div className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1">
              <AlertCircle className="w-3 h-3" />
              <span>Priority Growth Focus</span>
            </div>
            <div className="text-xs font-bold text-slate-900 dark:text-white mt-1 line-clamp-1">
              {summary.focusArea?.dimension}
            </div>
            <div className="text-[10px] font-mono font-bold text-amber-600 dark:text-amber-400 mt-0.5">
              {summary.focusArea?.score.toFixed(1)} / 5.0 · High-leverage win
            </div>
          </div>
        </div>
      </div>

      {/* Stage Filter Chips */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 dark:text-slate-400 mr-1">
            <Filter className="w-3 h-3" />
            <span>Stage:</span>
          </span>
          {(['All', 'Technical Screen', 'System Design', 'Final Loop'] as const).map((stage) => (
            <button
              key={stage}
              type="button"
              onClick={() => setStageFilter(stage)}
              data-testid={`feedback-filter-${stage.toLowerCase().replace(/\s+/g, '-')}`}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                stageFilter === stage
                  ? 'bg-[#0066CC] text-white shadow-2xs'
                  : 'bg-slate-100 dark:bg-[#0D1527] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-slate-300'
              }`}
            >
              {stage}
            </button>
          ))}
        </div>
        <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
          Showing {filteredReports.length} of {ANONYMIZED_FEEDBACK_REPORTS.length}
        </span>
      </div>

      {/* Feedback Cards */}
      <div className="space-y-3" data-testid="anonymized-feedback-list">
        {filteredReports.map((report) => {
          const signalBadgeStyle =
            report.signal === 'Strong Hire Signal'
              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
              : report.signal === 'Advancing'
              ? 'bg-blue-50 dark:bg-blue-950/60 text-[#0066CC] dark:text-[#38BDF8] border-blue-200 dark:border-blue-800'
              : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800';

          return (
            <div
              key={report.id}
              data-testid={`feedback-card-${report.id}`}
              className="p-4 rounded-xl bg-white dark:bg-[#0D1527] border border-slate-200 dark:border-slate-800 space-y-3 shadow-2xs"
            >
              {/* Card Header */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 pb-2.5 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                      {report.roleTitle}
                    </h4>
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-[#1A284A] text-[10px] font-bold text-slate-700 dark:text-slate-200">
                      {report.stage}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {report.anonymousPanelId}
                    </span>
                    <span>·</span>
                    <span>{report.industryTrack}</span>
                    <span>·</span>
                    <span>{report.completedDate}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono text-xs font-extrabold text-slate-900 dark:text-white px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                    {report.overallScore.toFixed(1)}/5.0
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${signalBadgeStyle}`}>
                    {report.signal}
                  </span>
                </div>
              </div>

              {/* Competency Score Bars */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {report.competencies.map((comp) => {
                  const pct = Math.round((comp.score / 5) * 100);
                  const barColor =
                    comp.score >= 4.4
                      ? 'bg-emerald-500'
                      : comp.score >= 3.8
                      ? 'bg-[#0066CC] dark:bg-[#38BDF8]'
                      : 'bg-amber-500';
                  return (
                    <div key={comp.dimension} className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          {comp.dimension}
                        </span>
                        <span className="font-mono font-bold text-slate-900 dark:text-white">
                          {comp.score.toFixed(1)}
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div className={`h-full rounded-full ${barColor}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Strengths & Growth Areas */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                <div className="p-3 rounded-lg bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200/70 dark:border-emerald-900/40 space-y-1.5">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>What Went Well</span>
                  </div>
                  <ul className="space-y-1 text-[11px] text-slate-700 dark:text-slate-300">
                    {report.strengths.map((s, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-3 rounded-lg bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-900/40 space-y-1.5">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-400 flex items-center gap-1">
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>Areas to Strengthen</span>
                  </div>
                  <ul className="space-y-1 text-[11px] text-slate-700 dark:text-slate-300">
                    {report.improvements.map((imp, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                        <span>{imp}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Takeaway & Practice Actions */}
              <div className="p-2.5 rounded-lg bg-blue-50/70 dark:bg-[#131D35] border border-blue-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-[11px]">
                <div className="text-slate-700 dark:text-slate-200">
                  <strong className="text-[#0066CC] dark:text-[#38BDF8]">Next-Round Tip: </strong>
                  <span>{report.actionableTip}</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {onOpenInterviewPrep && (
                    <button
                      type="button"
                      onClick={onOpenInterviewPrep}
                      className="px-2.5 py-1 rounded-lg font-bold bg-white dark:bg-[#1A284A] text-[#0066CC] dark:text-[#38BDF8] border border-blue-200 dark:border-slate-700 hover:bg-blue-50 transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <BookOpen className="w-3 h-3" />
                      <span>Prep STAR</span>
                    </button>
                  )}
                  {onOpenMockInterview && (
                    <button
                      type="button"
                      onClick={() => onOpenMockInterview(report.practiceTopic)}
                      className="px-2.5 py-1 rounded-lg font-bold bg-[#0066CC] hover:bg-[#0052A3] text-white transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3 text-[#B5E61D]" />
                      <span>Practice</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
