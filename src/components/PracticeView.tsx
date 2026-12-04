import React, { useState } from 'react';
import { CheckCircle2, HelpCircle, RotateCcw, Shuffle, XCircle } from 'lucide-react';
import type { PracticeQuestion } from '../data/practiceQuestions';
import { PRACTICE_QUESTIONS } from '../data/practiceQuestions';
import type { Language } from '../i18n/ui';
import { UI_TEXT } from '../i18n/ui';

interface PracticeViewProps {
  lang: Language;
}

interface ShuffledQuestion {
  question: PracticeQuestion;
  optionOrder: number[];
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildShuffledDeck(): ShuffledQuestion[] {
  return shuffleArray(PRACTICE_QUESTIONS).map((question) => ({
    question,
    optionOrder: shuffleArray(question.options.en.map((_, idx) => idx)),
  }));
}

export const PracticeView: React.FC<PracticeViewProps> = ({ lang }) => {
  const [deck, setDeck] = useState<ShuffledQuestion[]>(() => buildShuffledDeck());
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const t = UI_TEXT[lang].practice;

  const answeredCount = Object.keys(answers).length;
  const correctCount = deck.filter(
    ({ question }) => answers[question.id] === question.correctIndex
  ).length;

  const handleShuffle = () => {
    setAnswers({});
    setDeck(buildShuffledDeck());
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-soft)] pb-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[var(--ink-primary)]">
            {t.title}
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">{t.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-[var(--radius-input)] border border-[var(--color-accent)] bg-[var(--color-accent-wash)] px-3.5 py-2 text-center">
            <div className="font-display text-xs font-medium text-[var(--color-accent)]">
              {t.score.toLowerCase()}
            </div>
            <div className="font-mono-tech text-lg font-medium text-[var(--color-accent)] num">
              {correctCount} / {deck.length}
            </div>
          </div>

          <button
            type="button"
            onClick={handleShuffle}
            className="ink-btn flex items-center gap-1.5 px-3 py-2 font-display text-xs font-semibold cursor-pointer"
          >
            <Shuffle size={13} />
            <span>{lang === 'id' ? 'Acak Soal' : 'Shuffle'}</span>
          </button>

          {answeredCount > 0 && (
            <button
              type="button"
              onClick={() => setAnswers({})}
              className="ink-btn flex items-center gap-1.5 px-3 py-2 font-display text-xs font-semibold cursor-pointer"
            >
              <RotateCcw size={13} />
              <span>{t.reset}</span>
            </button>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {deck.map(({ question: q, optionOrder }, idx) => {
          const picked = answers[q.id];
          const isAnswered = picked !== undefined;
          const isCorrect = picked === q.correctIndex;

          return (
            <div key={q.id} className="ink-card cut-panel p-5 space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="font-display text-[13px] font-medium text-[var(--color-accent)]">
                  {q.topic[lang]}
                </span>
                <span className="font-mono-tech text-[13px] text-[var(--ink-muted)] num">
                  {t.scenario} #{idx + 1}
                </span>
              </div>

              <h2 className="max-w-none font-display text-lg font-semibold leading-snug text-[var(--ink-primary)]">
                {q.scenario[lang]}
              </h2>

              <div className="space-y-2">
                {optionOrder.map((oIdx) => {
                  const opt = q.options[lang][oIdx];
                  const isThisPicked = picked === oIdx;
                  const isThisCorrect = oIdx === q.correctIndex;

                  let style =
                    'border-[var(--border-soft)] bg-[var(--bg-panel)] hover:border-[var(--border-ink)]';
                  if (isAnswered) {
                    if (isThisCorrect) {
                      style =
                        'border-[var(--status-ok)] bg-[var(--color-accent-wash)] text-[var(--ink-primary)] font-semibold';
                    } else if (isThisPicked) {
                      style =
                        'border-[var(--status-err)] bg-[var(--bg-panel)] text-[var(--status-err)]';
                    } else {
                      style = 'border-[var(--border-soft)] bg-[var(--bg-panel)] opacity-60';
                    }
                  }

                  return (
                    <button
                      key={`${q.id}-${oIdx}`}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                      className={`flex w-full items-center justify-between gap-3 rounded-[var(--radius-input)] border px-4 py-3 text-left text-sm transition-colors cursor-pointer disabled:cursor-default ${style}`}
                    >
                      <span>{opt}</span>
                      {isAnswered && isThisCorrect && (
                        <CheckCircle2 size={16} className="shrink-0 text-[var(--status-ok)]" />
                      )}
                      {isAnswered && isThisPicked && !isThisCorrect && (
                        <XCircle size={16} className="shrink-0 text-[var(--status-err)]" />
                      )}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div className="border-t border-[var(--border-soft)] pt-3.5 text-sm leading-relaxed text-[var(--ink-primary)]">
                  <div
                    className={`flex items-center gap-1.5 font-display text-[13px] font-semibold ${
                      isCorrect ? 'text-[var(--status-ok)]' : 'text-[var(--color-accent)]'
                    }`}
                  >
                    <HelpCircle size={14} />
                    <span>{isCorrect ? t.spotOn : t.whyMatters}</span>
                  </div>
                  <p className="mt-1.5 text-[var(--ink-secondary)]">{q.explanation[lang]}</p>
                  <p className="mt-2 font-mono-tech text-[13px] text-[var(--ink-muted)]">
                    {t.realWorld}: {q.realWorldRef[lang]}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
