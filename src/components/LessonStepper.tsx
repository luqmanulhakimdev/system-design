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
        <span className="font-display text-xs font-medium text-[var(--ink-muted)]">
          {t.inThisLesson}
        </span>
        <span className="font-mono-tech text-xs text-[var(--ink-muted)] num">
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
                  className={`flex h-6 w-6 items-center justify-center rounded-full border font-mono-tech text-xs font-medium transition-colors num ${
                    isCurrent
                      ? 'border-[var(--color-accent-edge)] bg-[var(--color-accent)] text-[var(--color-accent-ink)]'
                      : isVisited
                        ? 'border-[var(--color-accent)] bg-[var(--color-accent-wash)] text-[var(--color-accent)]'
                        : 'border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--ink-muted)] group-hover:border-[var(--border-ink)]'
                  }`}
                >
                  {step.stepNumber}
                </span>
                <span
                  className={`max-w-[72px] text-center font-display text-[11px] leading-tight ${
                    isCurrent
                      ? 'font-semibold text-[var(--ink-primary)]'
                      : 'text-[var(--ink-muted)] group-hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {step.shortLabel}
                </span>
              </button>

              {idx < steps.length - 1 && (
                <div className="mt-3 h-px min-w-[12px] flex-1 bg-[var(--border-soft)]" />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
