import React, { useMemo } from 'react';
import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  GraduationCap,
  Plus,
  TrendingUp,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { Job } from '../types/career';
import { CandidateCompatibilityProfile } from '../utils/compatibilityScore';
import { analyzeSavedJobsSkillGaps } from '../utils/freeLearningResources';

interface ImproveProfilePanelProps {
  profile: CandidateCompatibilityProfile;
  savedJobs: Job[];
  onAddSkillToProfile: (skill: string) => Promise<void> | void;
  onBrowseJobs?: () => void;
  onOpenJobDetails?: (job: Job) => void;
}

export const ImproveProfilePanel: React.FC<ImproveProfilePanelProps> = ({
  profile,
  savedJobs,
  onAddSkillToProfile,
  onBrowseJobs,
  onOpenJobDetails,
}) => {
  const analysis = useMemo(
    () => analyzeSavedJobsSkillGaps(profile, savedJobs),
    [profile, savedJobs]
  );

  const highImpactCount = analysis.skillGaps.filter((g) => g.priority === 'High Impact').length;

  return (
    <div className="space-y-4 animate-in fade-in duration-150" data-testid="improve-profile-panel">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2.5 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
            <GraduationCap className="w-4 h-4 text-[#0066CC] dark:text-[#38BDF8]" />
            <span>Improve Your Profile · Saved Jobs Skill Roadmap</span>
          </h4>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Compares your current skills against your top {Math.min(3, Math.max(savedJobs.length, 1))} saved jobs and curates 100% free learning resources to close gaps.
          </p>
        </div>

        {onBrowseJobs && savedJobs.length < 3 && (
          <button
            type="button"
            onClick={onBrowseJobs}
            className="px-3 py-1.5 rounded-lg bg-white dark:bg-[#1A284A] hover:bg-slate-50 dark:hover:bg-[#223663] text-[#0066CC] dark:text-[#38BDF8] border border-slate-200 dark:border-slate-700 text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>{savedJobs.length === 0 ? 'Browse & Save Jobs' : `Save More (${savedJobs.length}/3)`}</span>
          </button>
        )}
      </div>

      {/* Empty State: No Saved Jobs */}
      {analysis.analyzedJobs.length === 0 ? (
        <div className="p-8 text-center bg-slate-50 dark:bg-[#0D1527] rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 space-y-3">
          <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#0066CC] dark:text-[#38BDF8] flex items-center justify-center mx-auto">
            <Bookmark className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h5 className="text-sm font-bold text-slate-900 dark:text-white">
              Bookmark Up to 3 Target Jobs to Analyze Skill Gaps
            </h5>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
              Save roles you are aiming for on the job board. This tool compares your profile skills against your top 3 saved positions and recommends free courses for any missing requirements.
            </p>
          </div>
          {onBrowseJobs && (
            <button
              type="button"
              onClick={onBrowseJobs}
              className="px-4 py-2 rounded-xl bg-[#0066CC] hover:bg-[#0052A3] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <span>Explore Open Positions</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Summary Readiness Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0D1527] border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Top Saved Jobs Analyzed
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-xl font-extrabold text-[#14243A] dark:text-white font-mono tabular-nums">
                  {analysis.analyzedJobs.length}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  of 3 max target roles
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0D1527] border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Average Saved-Job Fit
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-xl font-extrabold text-[#0066CC] dark:text-[#38BDF8] font-mono tabular-nums">
                  {analysis.averageScore}%
                </span>
                <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                  {analysis.matchedSkillsAcrossTop3.length} skills matched
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0D1527] border border-slate-200 dark:border-slate-800">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                Skill Gaps to Bridge
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-xl font-extrabold text-amber-600 dark:text-amber-400 font-mono tabular-nums">
                  {analysis.totalMissingSkills}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {highImpactCount > 0 ? `${highImpactCount} multi-job priority` : 'Free resources ready'}
                </span>
              </div>
            </div>
          </div>

          {/* Top 3 Saved Jobs Alignment Snapshot */}
          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 flex items-center justify-between">
              <span>Top {analysis.analyzedJobs.length} Saved Jobs Skill Comparison</span>
              <span className="font-normal normal-case text-slate-500">
                Your profile has <strong className="font-mono tabular-nums">{profile.skills.length}</strong> listed skills
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              {analysis.analyzedJobs.map(({ job, compatibility }) => {
                const scoreColor =
                  compatibility.skillsScore >= 75
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : compatibility.skillsScore >= 50
                      ? 'text-[#0066CC] dark:text-[#38BDF8]'
                      : 'text-amber-700 dark:text-amber-400';
                const barColor =
                  compatibility.skillsScore >= 75
                    ? 'bg-emerald-600 dark:bg-emerald-500'
                    : compatibility.skillsScore >= 50
                      ? 'bg-[#0066CC] dark:bg-[#38BDF8]'
                      : 'bg-amber-500';

                return (
                  <div
                    key={job.id}
                    className="p-3.5 rounded-xl bg-white dark:bg-[#0D1527] border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-col justify-between gap-2.5 text-xs"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 dark:text-white line-clamp-1">
                            {job.title}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {job.company?.name || 'MsmeBooks'}
                          </div>
                        </div>
                        <span className={`font-mono tabular-nums font-extrabold text-xs shrink-0 ${scoreColor}`}>
                          {compatibility.skillsScore}%
                        </span>
                      </div>

                      <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mt-2">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                          style={{ width: `${compatibility.skillsScore}%` }}
                        />
                      </div>

                      <div className="mt-2 text-[11px] text-slate-600 dark:text-slate-300 flex items-center justify-between font-mono tabular-nums">
                        <span>
                          Matched: <strong>{compatibility.matchedSkills.length}/{compatibility.totalJobSkills}</strong>
                        </span>
                        <span className={compatibility.missingSkills.length > 0 ? 'text-amber-700 dark:text-amber-400 font-semibold' : 'text-emerald-700 dark:text-emerald-400 font-semibold'}>
                          {compatibility.missingSkills.length === 0
                            ? 'Ready'
                            : `${compatibility.missingSkills.length} gap${compatibility.missingSkills.length > 1 ? 's' : ''}`}
                        </span>
                      </div>
                    </div>

                    {onOpenJobDetails && (
                      <button
                        type="button"
                        onClick={() => onOpenJobDetails(job)}
                        className="text-[11px] font-semibold text-[#0066CC] dark:text-[#38BDF8] hover:underline flex items-center gap-1 self-start cursor-pointer"
                      >
                        <span>View Job Requirements</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Skill Gaps & Free Online Learning Resources */}
          {analysis.skillGaps.length === 0 ? (
            <div className="p-5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/70 flex items-start gap-3 text-xs">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-bold text-emerald-900 dark:text-emerald-200 text-sm">
                  100% Skill Coverage Across Your Top {analysis.analyzedJobs.length} Saved Jobs
                </div>
                <p className="text-emerald-800/90 dark:text-emerald-300/90 leading-relaxed">
                  Every required skill across your top saved roles is already represented in your profile. Consider saving additional stretch roles on the job board to uncover new growth opportunities.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-[#0066CC] dark:text-[#38BDF8]" />
                  <span>Missing Skills &amp; Free Learning Resources ({analysis.skillGaps.length})</span>
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Sorted by demand across saved jobs
                </span>
              </div>

              <div className="space-y-3">
                {analysis.skillGaps.map((gap) => (
                  <div
                    key={gap.skill}
                    data-testid={`skill-gap-card-${gap.skill.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                    className="p-4 rounded-xl bg-white dark:bg-[#0D1527] border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-bold text-[#14243A] dark:text-white">
                            {gap.skill}
                          </span>
                          <span
                            className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                              gap.priority === 'High Impact'
                                ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300'
                                : 'bg-blue-50 dark:bg-blue-950/60 text-[#0066CC] dark:text-[#38BDF8]'
                            }`}
                          >
                            {gap.priority} · {gap.demandCount}/{analysis.analyzedJobs.length} Saved Jobs
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          Required by:{' '}
                          <span className="font-medium text-slate-700 dark:text-slate-300">
                            {gap.requiredByJobs.map((j) => `${j.title} (${j.companyName})`).join(' · ')}
                          </span>
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onAddSkillToProfile(gap.skill)}
                        className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-[#1A284A] hover:bg-[#0066CC] hover:text-white dark:hover:bg-[#0066CC] text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-[11px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors shrink-0 cursor-pointer"
                        title={`Mark ${gap.skill} as learned and add to your profile skills`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add to Profile</span>
                      </button>
                    </div>

                    {/* Curated Free Online Resources */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                      {gap.resources.map((res) => (
                        <a
                          key={res.id}
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2.5 rounded-lg bg-slate-50 dark:bg-[#131D35] hover:bg-blue-50/70 dark:hover:bg-[#1A284A] border border-slate-200/80 dark:border-slate-700/80 hover:border-[#0066CC]/50 dark:hover:border-[#38BDF8]/50 transition-colors flex flex-col justify-between gap-2 group"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center justify-between gap-1.5 text-[10px] font-bold">
                              <span className="text-[#0066CC] dark:text-[#38BDF8] truncate">
                                {res.provider}
                              </span>
                              <span className="text-emerald-700 dark:text-emerald-400 shrink-0">
                                {res.cost}
                              </span>
                            </div>
                            <div className="text-xs font-bold text-slate-900 dark:text-white leading-snug line-clamp-2 group-hover:text-[#0066CC] dark:group-hover:text-[#38BDF8] transition-colors">
                              {res.title}
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-2 text-[10px] text-slate-500 dark:text-slate-400 pt-1">
                            <span className="inline-flex items-center gap-1">
                              <BookOpen className="w-3 h-3" />
                              <span>{res.format}</span>
                            </span>
                            <span className="inline-flex items-center gap-1 font-mono tabular-nums shrink-0">
                              <Clock className="w-2.5 h-2.5" />
                              <span>{res.duration}</span>
                              <ExternalLink className="w-3 h-3 text-[#0066CC] dark:text-[#38BDF8]" />
                            </span>
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
