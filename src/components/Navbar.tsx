import React from 'react';
import {
  BookOpen,
  Cpu,
  FileText,
  FlaskConical,
  Globe,
  Home,
  Moon,
  Network,
  Search,
  Sun,
} from 'lucide-react';
import type { Language } from '../i18n/ui';
import { UI_TEXT } from '../i18n/ui';
import type { NavTab } from '../types/curriculum';

interface NavbarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenSearch: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  lang: Language;
  onToggleLang: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onSelectTab,
  onOpenSearch,
  isDark,
  onToggleTheme,
  lang,
  onToggleLang,
}) => {
  const t = UI_TEXT[lang];
  const navItems: { id: NavTab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: t.nav.home, icon: <Home size={15} /> },
    { id: 'learn', label: t.nav.learn, icon: <BookOpen size={15} /> },
    { id: 'practice', label: t.nav.practice, icon: <Cpu size={15} /> },
    { id: 'lab', label: t.nav.lab, icon: <FlaskConical size={15} /> },
    { id: 'cheatsheets', label: t.nav.cheatsheets, icon: <FileText size={15} /> },
  ];

  return (
    <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b-[1.5px] border-[var(--border-ink)] bg-[var(--bg-surface)] px-4 py-2.5">
      {/* Left: Brand + Tabs */}
      <div className="flex items-center gap-5">
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="flex items-center gap-2 cursor-pointer"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border-[1.5px] border-[var(--border-ink)] bg-[var(--accent-green)] text-[var(--accent-green-ink)] shadow-[0_1.5px_0_var(--border-ink)]">
            <Network size={17} strokeWidth={2.2} />
          </div>
          <span className="font-display text-base font-bold tracking-tight text-[var(--ink-primary)]">
            {t.brand}
          </span>
        </button>

        <nav className="hidden md:flex items-center gap-1.5">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'border-[1.5px] border-[var(--border-ink)] bg-[var(--accent-green)] text-[var(--accent-green-ink)] shadow-[0_1.5px_0_var(--border-ink)]'
                    : 'border-[1.5px] border-transparent text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Right: Search + Language + Theme Toggle */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onOpenSearch}
          className="flex items-center gap-2 rounded-lg border-[1.5px] border-[var(--border-soft)] bg-[var(--bg-page)] px-3 py-1.5 text-xs text-[var(--ink-muted)] hover:border-[var(--border-ink)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
        >
          <Search size={14} />
          <span className="hidden sm:inline">{t.nav.searchPlaceholder}</span>
          <span className="sm:hidden">{t.nav.searchShort}</span>
          <kbd className="ml-1 rounded border border-[var(--border-soft)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono-tech text-[10px] text-[var(--ink-secondary)]">
            Ctrl K
          </kbd>
        </button>

        <button
          type="button"
          onClick={onToggleLang}
          className="flex h-8 items-center gap-1.5 rounded-lg border-[1.5px] border-[var(--border-soft)] bg-[var(--bg-page)] px-2.5 font-mono-tech text-xs font-bold text-[var(--ink-primary)] hover:border-[var(--border-ink)] cursor-pointer"
          title={t.nav.toggleLang}
        >
          <Globe size={14} className="text-[var(--ink-secondary)]" />
          <span>{lang.toUpperCase()}</span>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          className="flex h-8 w-8 items-center justify-center rounded-lg border-[1.5px] border-[var(--border-soft)] bg-[var(--bg-page)] text-[var(--ink-secondary)] hover:border-[var(--border-ink)] hover:text-[var(--ink-primary)] cursor-pointer"
          title={isDark ? t.nav.toggleThemeLight : t.nav.toggleThemeDark}
        >
          {isDark ? <Sun size={15} /> : <Moon size={15} />}
        </button>
      </div>

      {/* Mobile Nav */}
      <nav className="flex w-full items-center gap-1 overflow-x-auto md:hidden pt-1">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium cursor-pointer ${
                isActive
                  ? 'border border-[var(--border-ink)] bg-[var(--accent-green)] text-[var(--accent-green-ink)]'
                  : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)]'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
};
