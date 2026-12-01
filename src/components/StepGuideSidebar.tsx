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

  // Progressively check off learning objectives as user advances through steps
  const checkedCount = Math.max(
    1,
    Math.ceil(((currentStepIndex + 1) / lesson.steps.length) * lesson.learningObjectives.length)
  );

  return (
    <aside className="flex w-full xl:w-80 shrink-0 flex-col gap-3.5 border-l-[1.5px] border-[var(--border-soft)] bg-[var(--bg-page)] p-3.5">
      {/* Main Step Card */}
      <div className="ink-card p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="font-mono-tech text-[11px] font-semibold tracking-wider text-[var(--ink-muted)]">
            {t.step} {currentStepIndex + 1} / {lesson.steps.length}
          </span>
          <span className="rounded border border-[var(--border-ink)] bg-[var(--accent-yellow)] px-2 py-0.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider text-[var(--ink-primary)]">
            {step.phase}
          </span>
        </div>

        <h2 className="font-display text-lg font-bold leading-snug text-[var(--ink-primary)]">
          {step.title}
        </h2>

        <p className="text-[13px] leading-relaxed text-[var(--ink-secondary)]">
          {step.description}
        </p>

        {/* KEY IDEA Lavender Box */}
        <div className="rounded-lg border border-[var(--accent-lavender-border)] bg-[var(--accent-lavender)] p-3">
          <div className="flex items-center gap-1.5 font-mono-tech text-[10.5px] font-bold uppercase tracking-wider text-[var(--ink-primary)]">
            <Lightbulb size={13} className="text-violet-700 dark:text-violet-300" />
            <span>{t.keyIdea}</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-primary)]">
            {step.keyIdea}
          </p>
        </div>

        {/* Navigation Buttons */}
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={onPrevStep}
            disabled={isFirst}
            className="ink-btn flex items-center gap-1 bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--ink-primary)] cursor-pointer"
          >
            <ArrowLeft size={13} />
            <span>{t.back}</span>
          </button>

          {!isLast ? (
            <button
              type="button"
              onClick={onNextStep}
              className="ink-btn flex-1 flex items-center justify-center gap-1.5 bg-[var(--accent-green)] px-3 py-2 text-xs font-bold text-[var(--accent-green-ink)] cursor-pointer"
            >
              <span className="truncate">{t.next}: {nextStep?.shortLabel}</span>
              <ArrowRight size={13} className="shrink-0" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleComplete}
              className={`ink-btn flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold cursor-pointer ${
                isLessonCompleted
                  ? 'bg-[var(--bg-surface)] text-[var(--ink-primary)]'
                  : 'bg-[var(--accent-green-strong)] text-[var(--accent-green-ink)]'
              }`}
            >
              <span>{isLessonCompleted ? t.completed : t.markComplete}</span>
            </button>
          )}
        </div>

        {/* Keyboard Shortcuts */}
        <div className="flex items-center justify-center gap-2 pt-1 font-mono-tech text-[10.5px] text-[var(--ink-muted)]">
          <span>← → {t.shortcuts.step}</span>
          <span>·</span>
          <span>R {t.shortcuts.replay}</span>
          <span>·</span>
          <span>Space {t.shortcuts.pause}</span>
        </div>
      </div>

      {/* YOU'LL LEARN Checklist Card */}
      <div className="ink-card-soft p-4">
        <div className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
          {t.youllLearn}
        </div>
        <ul className="mt-2.5 space-y-2">
          {lesson.learningObjectives.map((obj, idx) => {
            const isChecked = isLessonCompleted || idx < checkedCount;
            return (
              <li
                key={obj}
                className={`flex items-start gap-2 text-xs leading-snug ${
                  isChecked ? 'text-[var(--ink-primary)]' : 'text-[var(--ink-muted)]'
                }`}
              >
                {isChecked ? (
                  <CheckSquare
                    size={14}
                    className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                  />
                ) : (
                  <Square size={14} className="mt-0.5 shrink-0 opacity-60" />
                )}
                <span>{obj}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
};
