import React from 'react';
import type { Language } from '../i18n/ui';
import { UI_TEXT } from '../i18n/ui';
import type { LessonStep } from '../types/curriculum';

interface LessonStepperProps {
  steps: LessonStep[];
  currentStepIndex: number;
  onSelectStep: (index: number) => void;
  lang: Language;
}

export const LessonStepper: React.FC<LessonStepperProps> = ({
  steps,
  currentStepIndex,
  onSelectStep,
  lang,
}) => {
  const t = UI_TEXT[lang].stepper;
  return (
    <div className="ink-card-soft px-4 py-3">
      <div className="flex items-center justify-between">
        <span className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
          {t.inThisLesson}
        </span>
        <span className="font-mono-tech text-[11px] text-[var(--ink-muted)]">
          {t.step} {currentStepIndex + 1} {t.of} {steps.length}
        </span>
      </div>

      <div className="mt-2.5 flex items-start gap-1 overflow-x-auto pb-1">
        {steps.map((step, idx) => {
          const isCurrent = idx === currentStepIndex;
          const isVisited = idx < currentStepIndex;

          return (
            <React.Fragment key={step.id}>
              <button
                type="button"
                onClick={() => onSelectStep(idx)}
                className="group flex shrink-0 flex-col items-center gap-1 px-1.5 cursor-pointer"
              >
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full border font-mono-tech text-[11px] font-bold transition-all ${
                    isCurrent
                      ? 'border-[var(--border-ink)] bg-[var(--accent-green)] text-[var(--accent-green-ink)] shadow-[0_1.5px_0_var(--border-ink)] scale-105'
                      : isVisited
                        ? 'border-[var(--border-ink)] bg-[var(--bg-surface)] text-[var(--ink-primary)]'
                        : 'border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--ink-muted)] group-hover:border-[var(--border-ink)]'
                  }`}
                >
                  {step.stepNumber}
                </span>
                <span
                  className={`max-w-[66px] text-center text-[10px] leading-tight ${
                    isCurrent
                      ? 'font-semibold text-[var(--ink-primary)]'
                      : 'text-[var(--ink-muted)] group-hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {step.shortLabel}
                </span>
              </button>

              {idx < steps.length - 1 && (
                <div className="mt-3 h-[1.5px] min-w-[12px] flex-1 bg-[var(--border-soft)]" />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
