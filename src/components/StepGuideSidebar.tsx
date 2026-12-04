import React from 'react';
import { ArrowLeft, ArrowRight, CheckSquare, Lightbulb, Square } from 'lucide-react';
import type { Language } from '../i18n/ui';
import { UI_TEXT } from '../i18n/ui';
import type { Lesson, LessonStep } from '../types/curriculum';

interface StepGuideSidebarProps {
  lesson: Lesson;
  currentStepIndex: number;
  onPrevStep: () => void;
  onNextStep: () => void;
  isLessonCompleted: boolean;
  onToggleComplete: () => void;
  lang: Language;
}

export const StepGuideSidebar: React.FC<StepGuideSidebarProps> = ({
  lesson,
  currentStepIndex,
  onPrevStep,
  onNextStep,
  isLessonCompleted,
  onToggleComplete,
  lang,
}) => {
  const t = UI_TEXT[lang].guide;
  const step: LessonStep = lesson.steps[currentStepIndex];
  const nextStep = lesson.steps[currentStepIndex + 1];
  const isFirst = currentStepIndex === 0;
  const isLast = currentStepIndex === lesson.steps.length - 1;

  const checkedCount = Math.max(
    1,
    Math.ceil(((currentStepIndex + 1) / lesson.steps.length) * lesson.learningObjectives.length)
  );

  return (
    <section className="grid w-full gap-4 md:grid-cols-12">
      {/* Step Guide Card */}
      <div className="ink-card cut-panel p-4 sm:p-5 flex flex-col justify-between gap-3.5 md:col-span-7">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-mono-tech text-xs font-medium text-[var(--ink-muted)] num">
              {t.step} {currentStepIndex + 1} / {lesson.steps.length}
            </span>
            <span className="rounded-[var(--radius-input)] border border-[var(--border-soft)] bg-[var(--bg-panel)] px-2 py-0.5 font-display text-xs font-medium text-[var(--ink-secondary)]">
              {step.phase.toLowerCase()}
            </span>
          </div>

          <h2 className="font-display text-lg font-semibold leading-snug text-[var(--ink-primary)]">
            {step.title}
          </h2>

          <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
            {step.description}
          </p>

          {/* Key Idea Sunken Cobalt Wash */}
          <div className="rounded-[var(--radius-input)] border border-[var(--color-accent)]/30 bg-[var(--color-accent-wash)] p-3.5">
            <div className="flex items-center gap-1.5 font-display text-xs font-semibold text-[var(--color-accent)]">
              <Lightbulb size={14} />
              <span>{t.keyIdea}</span>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--ink-primary)]">
              {step.keyIdea}
            </p>
          </div>
        </div>

        <div className="space-y-2 pt-1">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onPrevStep}
              disabled={isFirst}
              className="ink-btn flex items-center gap-1.5 px-3 py-2 font-display text-xs font-medium cursor-pointer"
            >
              <ArrowLeft size={13} />
              <span>{t.back}</span>
            </button>

            {!isLast ? (
              <button
                type="button"
                onClick={onNextStep}
                className="ink-btn key-primary flex-1 flex items-center justify-center gap-1.5 px-3 py-2 font-display text-xs font-semibold cursor-pointer"
              >
                <span className="truncate">
                  {t.next}: {nextStep?.shortLabel}
                </span>
                <ArrowRight size={13} className="shrink-0" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onToggleComplete}
                className={`ink-btn flex-1 flex items-center justify-center gap-1.5 px-3 py-2 font-display text-xs font-semibold cursor-pointer ${
                  isLessonCompleted ? '' : 'key-primary'
                }`}
              >
                <span>{isLessonCompleted ? t.completed : t.markComplete}</span>
              </button>
            )}
          </div>

          <div className="flex items-center justify-center gap-4 pt-1 font-mono-tech text-[11px] text-[var(--ink-muted)]">
            <span>← → {t.shortcuts.step}</span>
            <span>R {t.shortcuts.replay}</span>
            <span>Space {t.shortcuts.pause}</span>
          </div>
        </div>
      </div>

      {/* Learning Checklist Card */}
      <div className="ink-card-soft p-4 sm:p-5 md:col-span-5">
        <div className="font-display text-[13px] font-semibold text-[var(--ink-muted)]">
          {t.youllLearn}
        </div>
        <ul className="mt-3 divide-y divide-[var(--border-soft)]">
          {lesson.learningObjectives.map((obj, idx) => {
            const isChecked = isLessonCompleted || idx < checkedCount;
            return (
              <li
                key={obj}
                className={`flex items-start gap-2.5 py-2.5 text-sm leading-relaxed ${
                  isChecked ? 'text-[var(--ink-primary)]' : 'text-[var(--ink-muted)]'
                }`}
              >
                {isChecked ? (
                  <CheckSquare size={16} className="mt-0.5 shrink-0 text-[var(--status-ok)]" />
                ) : (
                  <Square size={16} className="mt-0.5 shrink-0 opacity-60" />
                )}
                <span>{obj}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};
