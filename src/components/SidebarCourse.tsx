import React, { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronRight, FileText, Folder } from 'lucide-react';
import { localizeLesson, localizeModuleTitle } from '../i18n/lessonsId';
import type { Language } from '../i18n/ui';
import { UI_TEXT } from '../i18n/ui';
import type { CourseModule } from '../types/curriculum';

interface SidebarCourseProps {
  modules: CourseModule[];
  activeLessonId: string;
  completedLessons: Set<string>;
  onSelectLesson: (lessonId: string) => void;
  lang: Language;
}

export const SidebarCourse: React.FC<SidebarCourseProps> = ({
  modules,
  activeLessonId,
  completedLessons,
  onSelectLesson,
  lang,
}) => {
  const t = UI_TEXT[lang].sidebar;
  const [expandedModules, setExpandedModules] = useState<Set<string>>(
    () => new Set(modules.map((m) => m.id))
  );

  const toggleModule = (id: string) => {
    setExpandedModules((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const totalLessons = modules.reduce((acc, m) => acc + m.lessons.length, 0);
  const completedCount = completedLessons.size;
  const progressPct = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  return (
    <aside className="flex h-full w-full lg:w-64 shrink-0 flex-col border-r-[1.5px] border-[var(--border-soft)] bg-[var(--bg-surface)]">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[var(--border-soft)] px-4 py-3">
        <div className="flex items-center gap-2 font-display text-sm font-bold text-[var(--ink-primary)]">
          <Folder size={15} className="text-[var(--ink-secondary)]" />
          <span>{t.course}</span>
        </div>
        <span className="font-mono-tech text-xs text-[var(--ink-muted)]">
          {totalLessons} {t.lessons}
        </span>
      </div>

      {/* Module Tree */}
      <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1">
        {modules.map((mod) => {
          const isOpen = expandedModules.has(mod.id);
          const doneInMod = mod.lessons.filter((l) => completedLessons.has(l.id)).length;

          return (
            <div key={mod.id} className="space-y-0.5">
              <button
                type="button"
                onClick={() => toggleModule(mod.id)}
                className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] cursor-pointer"
              >
                <span className="flex items-center gap-2 min-w-0">
                  {isOpen ? (
                    <ChevronDown size={13} className="shrink-0 text-[var(--ink-muted)]" />
                  ) : (
                    <ChevronRight size={13} className="shrink-0 text-[var(--ink-muted)]" />
                  )}
                  <Folder
                    size={14}
                    className="shrink-0"
                    style={{ color: mod.folderColor, fill: mod.folderColor }}
                  />
                  <span className="truncate font-mono-tech text-[11.5px]">
                    {mod.number}. {localizeModuleTitle(mod, lang)}
                  </span>
                </span>
                <span className="ml-2 shrink-0 font-mono-tech text-[10.5px] text-[var(--ink-muted)]">
                  {doneInMod}/{mod.lessons.length}
                </span>
              </button>

              {isOpen && (
                <div className="ml-5 space-y-0.5 border-l border-[var(--border-soft)] pl-2.5 py-0.5">
                  {mod.lessons.map((rawLesson) => {
                    const lesson = localizeLesson(rawLesson, lang);
                    const isActive = lesson.id === activeLessonId;
                    const isDone = completedLessons.has(lesson.id);

                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => onSelectLesson(lesson.id)}
                        className={`flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-xs transition-all cursor-pointer ${
                          isActive
                            ? 'border-[1.5px] border-[var(--border-ink)] bg-[var(--accent-green)] font-semibold text-[var(--accent-green-ink)] shadow-[0_1.5px_0_var(--border-ink)]'
                            : 'border-[1.5px] border-transparent text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          {isDone ? (
                            <CheckCircle2
                              size={13}
                              className="shrink-0 text-emerald-600 dark:text-emerald-400"
                            />
                          ) : (
                            <FileText size={13} className="shrink-0 opacity-65" />
                          )}
                          <span className="truncate leading-snug">{lesson.title}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom Progress Footer */}
      <div className="border-t border-[var(--border-soft)] bg-[var(--bg-panel)] px-4 py-3">
        <div className="flex items-center justify-between font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-secondary)]">
          <span>{t.progress}</span>
          <span>
            {completedCount} / {totalLessons}
          </span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full border border-[var(--border-ink)] bg-[var(--bg-surface)]">
          <div
            className="h-full bg-[var(--accent-green-strong)] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>
    </aside>
  );
};
