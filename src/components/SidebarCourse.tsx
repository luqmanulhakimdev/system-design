import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  FileText,
  Folder,
  PanelLeftClose,
} from 'lucide-react';
import { localizeLesson, localizeModuleTitle } from '../i18n/lessonsId';
import type { Language } from '../i18n/ui';
import { UI_TEXT } from '../i18n/ui';
import type { CourseModule, Lesson } from '../types/curriculum';

const SIDEBAR_WIDTH_KEY = 'sysdesign-sidebar-width-v1';
const DEFAULT_SIDEBAR_WIDTH = 272;
const MIN_SIDEBAR_WIDTH = 210;
const MAX_SIDEBAR_WIDTH = 480;

interface SidebarCourseProps {
  modules: CourseModule[];
  activeLessonId: string;
  completedLessons: Set<string>;
  onSelectLesson: (lessonId: string) => void;
  onCloseSidebar: () => void;
  lang: Language;
}

export const SidebarCourse: React.FC<SidebarCourseProps> = ({
  modules,
  activeLessonId,
  completedLessons,
  onSelectLesson,
  onCloseSidebar,
  lang,
}) => {
  const t = UI_TEXT[lang].sidebar;
  const [sidebarWidth, setSidebarWidth] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(SIDEBAR_WIDTH_KEY));
      if (Number.isFinite(saved) && saved >= MIN_SIDEBAR_WIDTH && saved <= MAX_SIDEBAR_WIDTH) {
        return saved;
      }
    } catch {
      // ignore
    }
    return DEFAULT_SIDEBAR_WIDTH;
  });
  const [isResizing, setIsResizing] = useState(false);
  const startXRef = useRef(0);
  const startWidthRef = useRef(DEFAULT_SIDEBAR_WIDTH);

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_WIDTH_KEY, String(sidebarWidth));
    } catch {
      // ignore
    }
  }, [sidebarWidth]);

  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      const delta = e.clientX - startXRef.current;
      const next = Math.min(
        MAX_SIDEBAR_WIDTH,
        Math.max(MIN_SIDEBAR_WIDTH, startWidthRef.current + delta)
      );
      setSidebarWidth(next);
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'col-resize';
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing]);

  const handleResizeStart = (e: React.MouseEvent) => {
    e.preventDefault();
    startXRef.current = e.clientX;
    startWidthRef.current = sidebarWidth;
    setIsResizing(true);
  };

  const [expandedModules, setExpandedModules] = useState<Set<string>>(
    () =>
      new Set([
        ...modules.map((m) => m.id),
        ...modules.flatMap((m) => m.subGroups?.map((sg) => sg.id) ?? []),
      ])
  );

  const toggleModule = (id: string) => {
    setExpandedModules((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const getModuleLessons = (mod: CourseModule): Lesson[] => [
    ...mod.lessons,
    ...(mod.subGroups?.flatMap((sg) => sg.lessons) ?? []),
  ];

  const totalLessons = modules.reduce((acc, m) => acc + getModuleLessons(m).length, 0);
  const completedCount = completedLessons.size;
  const progressPct = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  const renderLessonButton = (rawLesson: Lesson) => {
    const lesson = localizeLesson(rawLesson, lang);
    const isActive = lesson.id === activeLessonId;
    const isDone = completedLessons.has(lesson.id);

    return (
      <button
        key={lesson.id}
        type="button"
        onClick={() => onSelectLesson(lesson.id)}
        className={`flex w-full items-center justify-between gap-2 rounded-[var(--radius-input)] px-2.5 py-1.5 text-left text-[13px] transition-colors cursor-pointer ${
          isActive
            ? 'border border-[var(--color-accent)] bg-[var(--color-accent-wash)] font-semibold text-[var(--color-accent)]'
            : 'border border-transparent text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]'
        }`}
      >
        <span className="flex items-center gap-2 min-w-0">
          {isDone ? (
            <CheckCircle2 size={14} className="shrink-0 text-[var(--status-ok)]" />
          ) : (
            <FileText size={14} className="shrink-0 opacity-65" />
          )}
          <span className="truncate leading-snug">{lesson.title}</span>
        </span>
      </button>
    );
  };

  return (
    <aside
      style={{ '--sidebar-w': `${sidebarWidth}px` } as React.CSSProperties}
      className="relative flex w-full max-h-[380px] lg:max-h-none lg:sticky lg:top-[57px] lg:h-[calc(100vh-57px)] lg:w-[var(--sidebar-w)] shrink-0 flex-col border-b lg:border-b-0 lg:border-r border-[var(--border-soft)] bg-[var(--bg-surface)]"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[var(--border-soft)] px-4 py-3">
        <div className="flex items-center gap-2 font-display text-sm font-semibold text-[var(--ink-primary)]">
          <Folder size={15} className="text-[var(--ink-secondary)]" />
          <span>{t.course}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono-tech text-xs text-[var(--ink-muted)] num">
            {totalLessons} {t.lessons}
          </span>
          <button
            type="button"
            onClick={onCloseSidebar}
            title={t.hideSidebar}
            aria-label={t.hideSidebar}
            className="rounded p-1 text-[var(--ink-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
          >
            <PanelLeftClose size={15} />
          </button>
        </div>
      </div>

      {/* Module Tree */}
      <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1">
        {modules.map((mod) => {
          const isOpen = expandedModules.has(mod.id);
          const allInMod = getModuleLessons(mod);
          const doneInMod = allInMod.filter((l) => completedLessons.has(l.id)).length;

          return (
            <div key={mod.id} className="space-y-0.5">
              <button
                type="button"
                onClick={() => toggleModule(mod.id)}
                className="flex w-full items-center justify-between rounded-[var(--radius-input)] px-2 py-1.5 text-left text-[13px] font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2 min-w-0">
                  {isOpen ? (
                    <ChevronDown size={14} className="shrink-0 text-[var(--ink-muted)]" />
                  ) : (
                    <ChevronRight size={14} className="shrink-0 text-[var(--ink-muted)]" />
                  )}
                  <Folder
                    size={15}
                    className="shrink-0"
                    style={{ color: mod.folderColor, fill: mod.folderColor }}
                  />
                  <span className="truncate font-display text-[13px] font-medium">
                    {mod.number}. {localizeModuleTitle(mod, lang)}
                  </span>
                </span>
                <span className="ml-2 shrink-0 font-mono-tech text-[11px] text-[var(--ink-muted)] num">
                  {doneInMod}/{allInMod.length}
                </span>
              </button>

              {isOpen && (
                <div className="ml-5 space-y-0.5 border-l border-[var(--border-soft)] pl-2.5 py-0.5">
                  {mod.lessons.map(renderLessonButton)}

                  {mod.subGroups?.map((sg) => {
                    const isSubOpen = expandedModules.has(sg.id);
                    const doneInSub = sg.lessons.filter((l) => completedLessons.has(l.id)).length;
                    return (
                      <div key={sg.id} className="pt-1 space-y-0.5">
                        <button
                          type="button"
                          onClick={() => toggleModule(sg.id)}
                          className="flex w-full items-center justify-between rounded-[var(--radius-input)] px-2 py-1 text-left text-[13px] font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
                        >
                          <span className="flex items-center gap-1.5 min-w-0">
                            {isSubOpen ? (
                              <ChevronDown size={13} className="shrink-0 text-[var(--ink-muted)]" />
                            ) : (
                              <ChevronRight size={13} className="shrink-0 text-[var(--ink-muted)]" />
                            )}
                            <Folder
                              size={14}
                              className="shrink-0"
                              style={{
                                color: sg.folderColor ?? mod.folderColor,
                                fill: sg.folderColor ?? mod.folderColor,
                              }}
                            />
                            <span className="truncate font-display text-[13px] font-medium">
                              {sg.title}
                            </span>
                          </span>
                          <span className="ml-1.5 shrink-0 font-mono-tech text-[10.5px] text-[var(--ink-muted)] num">
                            {doneInSub}/{sg.lessons.length}
                          </span>
                        </button>

                        {isSubOpen && (
                          <div className="ml-4 space-y-0.5 border-l border-[var(--border-soft)] pl-2 py-0.5">
                            {sg.lessons.map(renderLessonButton)}
                          </div>
                        )}
                      </div>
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
        <div className="flex items-center justify-between font-display text-xs font-medium text-[var(--ink-secondary)]">
          <span>{t.progress}</span>
          <span className="font-mono-tech num">
            {completedCount} / {totalLessons}
          </span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full border border-[var(--border-ink)] bg-[var(--bg-surface)]">
          <div
            className="h-full bg-[var(--color-accent)]"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* VS Code-style Right Resize Handle (Desktop) */}
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize course sidebar"
        onMouseDown={handleResizeStart}
        onDoubleClick={() => setSidebarWidth(DEFAULT_SIDEBAR_WIDTH)}
        title="Drag to resize or double-click to reset"
        className={`hidden lg:block absolute top-0 right-[-3px] bottom-0 z-20 w-[6px] cursor-col-resize transition-colors ${
          isResizing
            ? 'bg-[var(--color-accent)]'
            : 'hover:bg-[var(--color-accent)]/60'
        }`}
      />
    </aside>
  );
};
