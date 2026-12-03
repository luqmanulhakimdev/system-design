import { useCallback, useEffect, useMemo, useState } from 'react';
import { BarChart2, Clock, ListChecks, PanelLeftOpen } from 'lucide-react';
import { CheatsheetsView } from './components/CheatsheetsView';
import { DesignLabView } from './components/DesignLabView';
import { DocumentationPanel } from './components/DocumentationPanel';
import { HomePage } from './components/HomePage';
import { IsometricCanvas } from './components/IsometricCanvas';
import { LessonStepper } from './components/LessonStepper';
import { Navbar } from './components/Navbar';
import { PracticeView } from './components/PracticeView';
import { SearchModal } from './components/SearchModal';
import { SidebarCourse } from './components/SidebarCourse';
import { StepGuideSidebar } from './components/StepGuideSidebar';
import { ALL_LESSONS, COURSE_MODULES } from './data/curriculum';
import { localizeLesson, localizeModuleTitle } from './i18n/lessonsId';
import type { Language } from './i18n/ui';
import { UI_TEXT } from './i18n/ui';
import type { NavTab } from './types/curriculum';

const STORAGE_PROGRESS_KEY = 'sysdesign-completed-lessons-v1';
const STORAGE_THEME_KEY = 'sysdesign-theme-v1';
const STORAGE_LANG_KEY = 'sysdesign-lang-v1';
const STORAGE_SIDEBAR_OPEN_KEY = 'sysdesign-sidebar-open-v1';

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [activeLessonId, setActiveLessonId] = useState<string>('latency-throughput');
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [replayKey, setReplayKey] = useState<number>(0);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_SIDEBAR_OPEN_KEY) !== 'false';
    } catch {
      return true;
    }
  });

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  const [lang, setLang] = useState<Language>(() => {
    try {
      return localStorage.getItem(STORAGE_LANG_KEY) === 'id' ? 'id' : 'en';
    } catch {
      return 'en';
    }
  });

  const [completedLessons, setCompletedLessons] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PROGRESS_KEY);
      return raw ? new Set(JSON.parse(raw) as string[]) : new Set();
    } catch {
      return new Set();
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(STORAGE_THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify([...completedLessons]));
    } catch {
      // ignore
    }
  }, [completedLessons]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LANG_KEY, lang);
    } catch {
      // ignore
    }
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SIDEBAR_OPEN_KEY, String(isSidebarOpen));
    } catch {
      // ignore
    }
  }, [isSidebarOpen]);

  const rawActiveLesson = useMemo(
    () => ALL_LESSONS.find((l) => l.id === activeLessonId) ?? ALL_LESSONS[0],
    [activeLessonId]
  );

  const activeLesson = useMemo(
    () => localizeLesson(rawActiveLesson, lang),
    [rawActiveLesson, lang]
  );

  const activeModule = useMemo(
    () => COURSE_MODULES.find((m) => m.id === activeLesson.moduleId) ?? COURSE_MODULES[0],
    [activeLesson.moduleId]
  );

  const activeModuleTotalLessons = useMemo(
    () =>
      activeModule.lessons.length +
      (activeModule.subGroups?.reduce((acc, sg) => acc + sg.lessons.length, 0) ?? 0),
    [activeModule]
  );

  const headerText = UI_TEXT[lang].lessonHeader;

  const currentStep = activeLesson.steps[stepIndex] ?? activeLesson.steps[0];

  const handleSelectLesson = useCallback((lessonId: string) => {
    setActiveLessonId(lessonId);
    setStepIndex(0);
    setIsPlaying(true);
    setReplayKey((k) => k + 1);
    setActiveTab('learn');
  }, []);

  const handleToggleComplete = useCallback(() => {
    setCompletedLessons((prev) => {
      const next = new Set(prev);
      if (next.has(activeLesson.id)) next.delete(activeLesson.id);
      else next.add(activeLesson.id);
      return next;
    });
  }, [activeLesson.id]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((o) => !o);
        return;
      }

      if (isSearchOpen || activeTab !== 'learn') return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if (e.key === 'ArrowRight') {
        setStepIndex((i) => Math.min(activeLesson.steps.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        setStepIndex((i) => Math.max(0, i - 1));
      } else if (e.key.toLowerCase() === 'r') {
        setReplayKey((k) => k + 1);
        setIsPlaying(true);
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeLesson.steps.length, activeTab, isSearchOpen]);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-page)] text-[var(--ink-primary)]">
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenSearch={() => setIsSearchOpen(true)}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
        lang={lang}
        onToggleLang={() => setLang((l) => (l === 'en' ? 'id' : 'en'))}
      />

      {activeTab === 'home' && (
        <HomePage
          lang={lang}
          modules={COURSE_MODULES}
          completedLessons={completedLessons}
          onStartLearning={(lessonId) => handleSelectLesson(lessonId ?? 'latency-throughput')}
          onNavigateTab={setActiveTab}
        />
      )}

      {activeTab === 'learn' && (
        <div className="flex flex-1 flex-col lg:flex-row">
          {/* Left Course Tree (Collapsible & Resizable) */}
          {isSidebarOpen && (
            <SidebarCourse
              modules={COURSE_MODULES}
              activeLessonId={activeLesson.id}
              completedLessons={completedLessons}
              onSelectLesson={handleSelectLesson}
              onCloseSidebar={() => setIsSidebarOpen(false)}
              lang={lang}
            />
          )}

          {/* Center Interactive Stage + Documentation */}
          <main className="flex-1 min-w-0 overflow-y-auto px-4 py-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-6xl space-y-4">
              {/* Lesson Header */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 font-mono-tech text-xs text-[var(--ink-muted)]">
                    {!isSidebarOpen && (
                      <button
                        type="button"
                        onClick={() => setIsSidebarOpen(true)}
                        className="ink-btn inline-flex items-center gap-1.5 bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-semibold text-[var(--ink-primary)] cursor-pointer"
                      >
                        <PanelLeftOpen size={13} />
                        <span>{UI_TEXT[lang].sidebar.showSidebar}</span>
                      </button>
                    )}
                    <span>
                      {activeModule.number}. {localizeModuleTitle(activeModule, lang)} / {headerText.lesson}{' '}
                      {activeLesson.orderInModule} {headerText.of} {activeModuleTotalLessons}
                    </span>
                  </div>

                  {/* Metadata Badges */}
                  <div className="flex flex-wrap items-center gap-2 font-mono-tech text-xs num">
                    <span className="flex items-center gap-1 rounded-[var(--radius-input)] border border-[var(--border-soft)] bg-[var(--bg-panel)] px-2.5 py-1 text-[var(--ink-secondary)]">
                      <Clock size={12} />
                      {activeLesson.duration}
                    </span>
                    <span className="flex items-center gap-1 rounded-[var(--radius-input)] border border-[var(--color-accent)] bg-[var(--color-accent-wash)] px-2.5 py-1 text-[var(--color-accent)]">
                      <BarChart2 size={12} />
                      {activeLesson.difficulty}
                    </span>
                    <span className="flex items-center gap-1 rounded-[var(--radius-input)] border border-[var(--border-soft)] bg-[var(--bg-panel)] px-2.5 py-1 text-[var(--ink-secondary)]">
                      <ListChecks size={12} />
                      {activeLesson.steps.length} {headerText.steps}
                    </span>
                  </div>
                </div>

                <h1 className="max-w-none font-display text-2xl sm:text-[26px] font-semibold tracking-tight text-[var(--ink-primary)] lg:whitespace-nowrap lg:overflow-x-auto">
                  {activeLesson.title}
                </h1>
                <p className="max-w-none text-xs sm:text-sm text-[var(--ink-secondary)]">
                  {activeLesson.subtitle}
                </p>
              </div>

              {/* Interactive Isometric Diagram Canvas */}
              <IsometricCanvas
                step={currentStep}
                isPlaying={isPlaying}
                onTogglePlay={() => setIsPlaying((p) => !p)}
                onReplay={() => {
                  setReplayKey((k) => k + 1);
                  setIsPlaying(true);
                }}
                replayKey={replayKey}
                lang={lang}
              />

              {/* IN THIS LESSON Stepper */}
              <LessonStepper
                steps={activeLesson.steps}
                currentStepIndex={stepIndex}
                onSelectStep={setStepIndex}
                lang={lang}
              />

              {/* Explanation, Usage & Real-World Case Documentation */}
              <DocumentationPanel
                lesson={activeLesson}
                documentation={activeLesson.documentation}
                lang={lang}
              />

              {/* Step Guide & Learning Checklist (placed below documentation) */}
              <StepGuideSidebar
                lesson={activeLesson}
                currentStepIndex={stepIndex}
                onPrevStep={() => setStepIndex((i) => Math.max(0, i - 1))}
                onNextStep={() =>
                  setStepIndex((i) => Math.min(activeLesson.steps.length - 1, i + 1))
                }
                isLessonCompleted={completedLessons.has(activeLesson.id)}
                onToggleComplete={handleToggleComplete}
                lang={lang}
              />
            </div>
          </main>
        </div>
      )}

      {activeTab === 'practice' && <PracticeView lang={lang} />}
      {activeTab === 'lab' && <DesignLabView lang={lang} />}
      {activeTab === 'cheatsheets' && <CheatsheetsView lang={lang} />}

      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        modules={COURSE_MODULES}
        onSelectLesson={handleSelectLesson}
        lang={lang}
      />
    </div>
  );
}

export default App;
