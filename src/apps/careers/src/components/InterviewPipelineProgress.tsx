import React, { useMemo } from 'react';
import { Check, Clock, ArrowRight, Building2, AlertCircle, CheckCircle2 } from 'lucide-react';
import { PipelineStatus } from '../types/career';
import { resolveApplicationPipelineProgress } from '../utils/companyHiringPipeline';

interface InterviewPipelineProgressProps {
  companyName?: string;
  status: PipelineStatus;
  interviewDate?: string;
  applicationId?: string;
}

export const InterviewPipelineProgress: React.FC<InterviewPipelineProgressProps> = ({
  companyName,
  status,
  interviewDate,
  applicationId,
}) => {
  const pipeline = useMemo(
    () => resolveApplicationPipelineProgress(companyName, status),
    [companyName, status]
  );

  const isNegativeTerminal =
    pipeline.terminalOutcome === 'rejected' || pipeline.terminalOutcome === 'withdrawn';
  const isPositiveTerminal =
    pipeline.terminalOutcome === 'hired' || status === 'offer';

  const fillBarPercent =
    pipeline.stages.length > 1
      ? Math.round((pipeline.currentStageIndex / (pipeline.stages.length - 1)) * 100)
      : 100;

  return (
    <div
      className="pt-2.5 border-t border-slate-100 dark:border-slate-800/80 space-y-2.5"
      data-testid={applicationId ? `interview-pipeline-progress-${applicationId}` : 'interview-pipeline-progress'}
    >
      {/* Pipeline Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-1.5 min-w-0">
          <Building2 className="w-3.5 h-3.5 text-[#0066CC] dark:text-[#38BDF8] shrink-0" />
          <span className="font-bold text-slate-800 dark:text-slate-200 truncate">
            Interview Pipeline Progress
          </span>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
          <span className="text-slate-500 dark:text-slate-400 truncate">
            {pipeline.flowLabel}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0 font-mono tabular-nums">
          <span className="text-slate-500 dark:text-slate-400">
            Stage {pipeline.currentStageIndex + 1}/{pipeline.stages.length}
          </span>
          <span
            className={`font-extrabold ${
              isNegativeTerminal
                ? 'text-rose-600 dark:text-rose-400'
                : isPositiveTerminal
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-[#0066CC] dark:text-[#38BDF8]'
            }`}
          >
            {isNegativeTerminal
              ? status === 'withdrawn'
                ? 'Withdrawn'
                : 'Closed'
              : `${pipeline.progressPercent}%`}
          </span>
        </div>
      </div>

      {/* Visual Step-by-Step Company Pipeline Bar */}
      <div className="relative pt-1">
        {/* Track Line aligned strictly between first and last stage centers */}
        <div
          className="hidden sm:block absolute top-[15px] h-0.5 bg-slate-200 dark:bg-slate-800 rounded-full"
          style={{
            left: `${50 / pipeline.stages.length}%`,
            right: `${50 / pipeline.stages.length}%`,
          }}
          aria-hidden="true"
        >
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              isNegativeTerminal
                ? 'bg-rose-400 dark:bg-rose-600'
                : isPositiveTerminal
                  ? 'bg-emerald-500'
                  : 'bg-[#0066CC] dark:bg-[#38BDF8]'
            }`}
            style={{ width: `${fillBarPercent}%` }}
          />
        </div>

        <div
          className="grid gap-2 relative z-10"
          style={{
            gridTemplateColumns: `repeat(${pipeline.stages.length}, minmax(0, 1fr))`,
          }}
        >
          {pipeline.stages.map((stage, idx) => {
            const isCompleted =
              pipeline.terminalOutcome === 'hired'
                ? idx <= pipeline.currentStageIndex
                : idx < pipeline.currentStageIndex;
            const isCurrent =
              pipeline.terminalOutcome !== 'hired' && idx === pipeline.currentStageIndex;

            return (
              <div
                key={stage.id}
                className="flex flex-col items-center text-center gap-1 min-w-0"
                title={`${stage.label}: ${stage.shortDescription} (${stage.typicalDuration})`}
              >
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-mono font-bold border transition-all shrink-0 ${
                    isCompleted
                      ? 'bg-emerald-600 dark:bg-emerald-500 text-white border-emerald-600 dark:border-emerald-500 shadow-2xs'
                      : isCurrent
                        ? isNegativeTerminal
                          ? 'bg-rose-600 text-white border-rose-600 ring-4 ring-rose-500/20'
                          : 'bg-[#0066CC] dark:bg-[#38BDF8] text-white dark:text-[#0B132B] border-[#0066CC] dark:border-[#38BDF8] ring-4 ring-[#0066CC]/15 dark:ring-[#38BDF8]/20'
                        : 'bg-white dark:bg-[#0D1527] text-slate-400 dark:text-slate-500 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  ) : (
                    <span className="tabular-nums">{idx + 1}</span>
                  )}
                </div>

                <span
                  className={`text-[10px] leading-tight line-clamp-2 px-0.5 ${
                    isCurrent
                      ? isNegativeTerminal
                        ? 'font-bold text-rose-700 dark:text-rose-400'
                        : 'font-bold text-[#0066CC] dark:text-[#38BDF8]'
                      : isCompleted
                        ? 'font-semibold text-slate-800 dark:text-slate-200'
                        : 'font-medium text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {stage.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Stage Context Footer */}
      <div className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#131D35] border border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-[11px]">
        <div className="flex items-start sm:items-center gap-1.5 text-slate-700 dark:text-slate-300 min-w-0">
          {isNegativeTerminal ? (
            <AlertCircle className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5 sm:mt-0" />
          ) : isPositiveTerminal ? (
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5 sm:mt-0" />
          ) : (
            <Clock className="w-3.5 h-3.5 text-[#0066CC] dark:text-[#38BDF8] shrink-0 mt-0.5 sm:mt-0" />
          )}
          <span className="truncate sm:whitespace-normal">
            {isNegativeTerminal ? (
              status === 'withdrawn'
                ? 'Application withdrawn by candidate.'
                : `Process concluded during ${pipeline.currentStage.label}.`
            ) : (
              <>
                <strong className="text-slate-900 dark:text-white">{pipeline.currentStage.label}:</strong>{' '}
                {pipeline.currentStage.shortDescription}
              </>
            )}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
          {interviewDate && status === 'interview' && (
            <span className="font-mono tabular-nums text-[#0066CC] dark:text-[#38BDF8]">
              Scheduled: {new Date(interviewDate).toLocaleDateString()}
            </span>
          )}
          {!isNegativeTerminal && pipeline.nextStage && (
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <span>Next:</span>
              <span className="text-slate-700 dark:text-slate-200 font-bold">
                {pipeline.nextStage.label}
              </span>
              <ArrowRight className="w-2.5 h-2.5" />
            </span>
          )}
          {!isNegativeTerminal && !pipeline.nextStage && (
            <span className="text-emerald-700 dark:text-emerald-400 font-bold whitespace-nowrap">
              Final Stage ({pipeline.currentStage.typicalDuration})
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
