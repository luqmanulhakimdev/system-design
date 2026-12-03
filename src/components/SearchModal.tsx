import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, FileText, Search, X } from 'lucide-react';
import { localizeLesson, localizeModuleTitle } from '../i18n/lessonsId';
import type { Language } from '../i18n/ui';
import { UI_TEXT } from '../i18n/ui';
import type { CourseModule, Lesson } from '../types/curriculum';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  modules: CourseModule[];
  onSelectLesson: (lessonId: string) => void;
  lang: Language;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  modules,
  onSelectLesson,
  lang,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const t = UI_TEXT[lang].search;

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [isOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const items: { moduleTitle: string; lesson: Lesson }[] = [];

    for (const mod of modules) {
      const entries: { label: string; lesson: Lesson }[] = [
        ...mod.lessons.map((l) => ({
          label: `${mod.number}. ${localizeModuleTitle(mod, lang)}`,
          lesson: l,
        })),
        ...(mod.subGroups?.flatMap((sg) =>
          sg.lessons.map((l) => ({
            label: `${mod.number}. ${localizeModuleTitle(mod, lang)} / ${sg.title}`,
            lesson: l,
          }))
        ) ?? []),
      ];

      for (const { label, lesson: rawLesson } of entries) {
        const lesson = localizeLesson(rawLesson, lang);
        const haystack = [
          lesson.title,
          lesson.subtitle,
          lesson.documentation.realWorldCase.company,
          ...lesson.learningObjectives,
        ]
          .join(' ')
          .toLowerCase();

        if (!q || haystack.includes(q)) {
          items.push({ moduleTitle: label, lesson });
        }
      }
    }
    return items;
  }, [modules, query, lang]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[var(--color-ink)]/55 p-4 pt-20"
      onClick={onClose}
    >
      <div
        className="ink-card cut-panel w-full max-w-xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-[var(--border-soft)] px-4 py-3">
          <Search size={16} className="text-[var(--ink-muted)]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.placeholder}
            className="flex-1 bg-transparent text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-[var(--ink-muted)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="py-8 text-center text-xs text-[var(--ink-muted)]">
              {t.empty} &ldquo;{query}&rdquo;.
            </div>
          ) : (
            results.map(({ moduleTitle, lesson }) => (
              <button
                key={lesson.id}
                type="button"
                onClick={() => {
                  onSelectLesson(lesson.id);
                  onClose();
                }}
                className="flex w-full items-center justify-between gap-3 rounded-[var(--radius-input)] px-3 py-2.5 text-left hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <FileText size={15} className="mt-0.5 shrink-0 text-[var(--ink-secondary)]" />
                  <div className="min-w-0">
                    <div className="font-display text-sm font-semibold text-[var(--ink-primary)] truncate">
                      {lesson.title}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 font-display text-xs text-[var(--ink-muted)]">
                      <span>{moduleTitle}</span>
                      <span>
                        {t.casePrefix}: {lesson.documentation.realWorldCase.company}
                      </span>
                    </div>
                  </div>
                </div>
                <ArrowRight size={14} className="shrink-0 text-[var(--ink-muted)]" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
