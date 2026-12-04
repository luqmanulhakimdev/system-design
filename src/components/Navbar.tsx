import React, { useState } from 'react';
import {
  BookOpen,
  Cpu,
  FileText,
  FlaskConical,
  Globe,
  Home,
  Menu,
  Moon,
  Network,
  Search,
  Sun,
  X,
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
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = UI_TEXT[lang];
  const navItems: { id: NavTab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: t.nav.home, icon: <Home size={15} /> },
    { id: 'learn', label: t.nav.learn, icon: <BookOpen size={15} /> },
    { id: 'practice', label: t.nav.practice, icon: <Cpu size={15} /> },
    { id: 'lab', label: t.nav.lab, icon: <FlaskConical size={15} /> },
    { id: 'cheatsheets', label: t.nav.cheatsheets, icon: <FileText size={15} /> },
  ];

  return (
    <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-ink)] bg-[var(--bg-surface)] px-4 py-2.5">
      {/* Left: Brand + Tabs */}
      <div className="flex items-center gap-5">
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="flex items-center gap-2.5 cursor-pointer"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-input)] border border-[var(--color-accent-edge)] bg-[var(--color-accent)] text-[var(--color-accent-ink)] shadow-[var(--shadow-key-accent)]">
            <Network size={16} strokeWidth={2.2} />
          </div>
          <span className="font-display text-base font-semibold tracking-tight text-[var(--ink-primary)]">
            {t.brand}
          </span>
        </button>

        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex items-center gap-1.5 rounded-[var(--radius-input)] px-3 py-1.5 font-display text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'border border-[var(--color-accent)] bg-[var(--color-accent-wash)] text-[var(--color-accent)]'
                    : 'border border-transparent text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]'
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
          className="flex items-center gap-2 rounded-[var(--radius-input)] border border-[var(--border-soft)] bg-[var(--bg-panel)] px-2.5 sm:px-3 py-1.5 text-xs text-[var(--ink-muted)] hover:border-[var(--border-ink)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
        >
          <Search size={14} />
          <span className="hidden sm:inline">{t.nav.searchPlaceholder}</span>
          <span className="sm:hidden">{t.nav.searchShort}</span>
          <kbd className="hidden sm:inline ml-1 rounded border border-[var(--border-soft)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono-tech text-[10px] text-[var(--ink-secondary)]">
            Ctrl K
          </kbd>
        </button>

        <button
          type="button"
          onClick={onToggleLang}
          className="flex h-8 items-center gap-1.5 rounded-[var(--radius-input)] border border-[var(--border-soft)] bg-[var(--bg-panel)] px-2.5 font-display text-xs font-semibold text-[var(--ink-primary)] hover:border-[var(--border-ink)] transition-colors cursor-pointer"
          title={t.nav.toggleLang}
        >
          <Globe size={14} className="text-[var(--ink-secondary)]" />
          <span>{lang.toUpperCase()}</span>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-input)] border border-[var(--border-soft)] bg-[var(--bg-panel)] text-[var(--ink-secondary)] hover:border-[var(--border-ink)] hover:text-[var(--ink-primary)] transition-colors cursor-pointer"
          title={isDark ? t.nav.toggleThemeLight : t.nav.toggleThemeDark}
        >
          {isDark ? <Sun size={15} /> : <Moon size={15} />}
        </button>

        {/* Mobile Burger Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-input)] border border-[var(--border-soft)] bg-[var(--bg-panel)] text-[var(--ink-primary)] hover:border-[var(--border-ink)] transition-colors cursor-pointer md:hidden"
        >
          {mobileOpen ? <X size={16} /> : <Menu size={16} />}
        </button>
      </div>

      {/* Mobile Burger Menu Drawer */}
      {mobileOpen && (
        <nav className="w-full border-t border-[var(--border-soft)] pt-2.5 pb-1 space-y-1 md:hidden">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  setMobileOpen(false);
                }}
                className={`flex w-full items-center gap-2.5 rounded-[var(--radius-input)] px-3 py-2 font-display text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'border border-[var(--color-accent)] bg-[var(--color-accent-wash)] text-[var(--color-accent)]'
                    : 'border border-transparent text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
};
