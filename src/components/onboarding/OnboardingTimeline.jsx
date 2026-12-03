import React from 'react';
import { CheckCircle2, Clock, CircleDot } from 'lucide-react';
import { ONBOARDING_STAGES, getStageNumberForStatus } from '../../services/onboardingService';

/**
 * Reusable 5-stage onboarding status timeline.
 * Highlights completed stages, the active current stage, and upcoming stages.
 */
export const OnboardingTimeline = ({ status = 'Pending Review' }) => {
  const currentStage = getStageNumberForStatus(status);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-brand-navy uppercase tracking-wider">
          Onboarding Progress Timeline
        </h3>
        <span className="text-xs font-semibold text-brand-blue bg-brand-blue-light px-2.5 py-1 rounded-full">
          Stage {currentStage} of {ONBOARDING_STAGES.length}
        </span>
      </div>

      {/* Responsive Timeline Steps */}
      <div className="relative space-y-3">
        {ONBOARDING_STAGES.map((stage, index) => {
          const isCompleted = stage.stageNumber < currentStage || (currentStage === 5 && stage.stageNumber === 5);
          const isCurrent = stage.stageNumber === currentStage && !(currentStage === 5 && isCompleted);
          const isLast = index === ONBOARDING_STAGES.length - 1;

          return (
            <div key={stage.id} className="relative flex items-start gap-4">
              {/* Vertical Connector Line */}
              {!isLast && (
                <div
                  className={`absolute left-4 top-9 bottom-0 w-0.5 -mb-3 ${
                    stage.stageNumber < currentStage ? 'bg-brand-green' : 'bg-enterprise-200'
                  }`}
                />
              )}

              {/* Stage Icon */}
              <div
                className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-2 transition-colors ${
                  isCompleted
                    ? 'bg-brand-green border-brand-green text-white'
                    : isCurrent
                    ? 'bg-brand-blue border-brand-blue text-white ring-4 ring-blue-100'
                    : 'bg-white border-enterprise-300 text-enterprise-400'
                }`}
              >
                {isCompleted ? (
                  <CheckCircle2 className="w-4 h-4" />
                ) : isCurrent ? (
                  <CircleDot className="w-4 h-4 animate-pulse" />
                ) : (
                  <span className="text-xs font-bold">{stage.stageNumber}</span>
                )}
              </div>

              {/* Stage Details */}
              <div
                className={`flex-1 p-3.5 rounded-xl border transition-all ${
                  isCurrent
                    ? 'bg-brand-blue-light/60 border-blue-200 shadow-subtle'
                    : isCompleted
                    ? 'bg-brand-green-light/40 border-emerald-200'
                    : 'bg-enterprise-50/70 border-enterprise-200'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-enterprise-400">
                      0{stage.stageNumber}
                    </span>
                    <h4
                      className={`text-sm font-bold ${
                        isCurrent
                          ? 'text-brand-blue'
                          : isCompleted
                          ? 'text-emerald-900'
                          : 'text-enterprise-700'
                      }`}
                    >
                      {stage.timelineTitle}
                    </h4>
                  </div>

                  {isCompleted ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                      Completed
                    </span>
                  ) : isCurrent ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-blue bg-blue-100 px-2 py-0.5 rounded-full">
                      <Clock className="w-3 h-3" />
                      Current Stage
                    </span>
                  ) : (
                    <span className="text-[11px] font-medium text-enterprise-400">
                      Upcoming
                    </span>
                  )}
                </div>
                <p className="text-xs text-enterprise-600 mt-1 leading-relaxed">
                  {stage.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default OnboardingTimeline;
