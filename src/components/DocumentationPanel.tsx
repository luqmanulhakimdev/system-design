import React, { useState } from 'react';
import {
  BookOpen,
  Building2,
  Check,
  CheckCircle2,
  Code2,
  Compass,
  Copy,
  Scale,
  XCircle,
} from 'lucide-react';
import type { Language } from '../i18n/ui';
import { UI_TEXT } from '../i18n/ui';
import type { LessonDocumentation } from '../types/curriculum';

interface DocumentationPanelProps {
  documentation: LessonDocumentation;
  lang: Language;
}

type DocTab = 'explanation' | 'usage' | 'realworld';

export const DocumentationPanel: React.FC<DocumentationPanelProps> = ({
  documentation,
  lang,
}) => {
  const [activeTab, setActiveTab] = useState<DocTab>('explanation');
  const [copied, setCopied] = useState(false);
  const t = UI_TEXT[lang].docs;

  const { realWorldCase } = documentation;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(realWorldCase.codeSnippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in non-HTTPS contexts
    }
  };

  return (
    <section className="ink-card overflow-hidden">
      {/* Tab Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-[1.5px] border-[var(--border-soft)] bg-[var(--bg-panel)] px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTab('explanation')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'explanation'
                ? 'border-[1.5px] border-[var(--border-ink)] bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-[0_1.5px_0_var(--border-ink)]'
                : 'border-[1.5px] border-transparent text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)]'
            }`}
          >
            <BookOpen size={14} />
            <span>{t.tabExplanation}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('usage')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'usage'
                ? 'border-[1.5px] border-[var(--border-ink)] bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-[0_1.5px_0_var(--border-ink)]'
                : 'border-[1.5px] border-transparent text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)]'
            }`}
          >
            <Compass size={14} />
            <span>{t.tabUsage}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('realworld')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'realworld'
                ? 'border-[1.5px] border-[var(--border-ink)] bg-[var(--accent-green)] text-[var(--accent-green-ink)] shadow-[0_1.5px_0_var(--border-ink)]'
                : 'border-[1.5px] border-transparent text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)]'
            }`}
          >
            <Building2 size={14} />
            <span>{t.tabRealWorld}: {realWorldCase.company}</span>
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <div className="p-4 sm:p-5">
        {activeTab === 'explanation' && (
          <div className="space-y-4">
            <div>
              <h3 className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                {t.overview}
              </h3>
              <div className="mt-1.5 space-y-2.5 text-sm leading-relaxed text-[var(--ink-primary)]">
                {documentation.explanation.split('\n\n').map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-page)] p-3.5">
              <h4 className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                {t.mechanics}
              </h4>
              <ul className="mt-2.5 space-y-2">
                {documentation.coreMechanics.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-xs sm:text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink-primary)]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'usage' && (
          <div className="space-y-4">
            <div className="grid gap-3 md:grid-cols-2">
              <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3.5">
                <div className="flex items-center gap-1.5 font-mono-tech text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 size={14} />
                  <span>{t.whenToUse}</span>
                </div>
                <ul className="mt-2 space-y-2">
                  {documentation.whenToUse.map((item) => (
                    <li key={item} className="text-xs leading-relaxed text-[var(--ink-primary)]">
                      • {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-lg border border-rose-500/30 bg-rose-500/5 p-3.5">
                <div className="flex items-center gap-1.5 font-mono-tech text-[11px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400">
                  <XCircle size={14} />
                  <span>{t.whenToAvoid}</span>
                </div>
                <ul className="mt-2 space-y-2">
                  {documentation.whenToAvoid.map((item) => (
                    <li key={item} className="text-xs leading-relaxed text-[var(--ink-primary)]">
                      • {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-1.5 font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                <Scale size={14} />
                <span>{t.tradeoffMatrix}</span>
              </div>
              <div className="mt-2 overflow-x-auto rounded-lg border border-[var(--border-soft)]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[var(--bg-panel)] font-mono-tech text-[11px] uppercase text-[var(--ink-secondary)]">
                    <tr>
                      <th className="px-3 py-2">{t.dim}</th>
                      <th className="px-3 py-2">{t.pros}</th>
                      <th className="px-3 py-2">{t.cons}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-soft)]">
                    {documentation.tradeoffs.map((row) => (
                      <tr key={row.aspect}>
                        <td className="px-3 py-2.5 font-semibold text-[var(--ink-primary)]">
                          {row.aspect}
                        </td>
                        <td className="px-3 py-2.5 text-[var(--ink-secondary)]">{row.pros}</td>
                        <td className="px-3 py-2.5 text-[var(--ink-secondary)]">{row.cons}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'realworld' && (
          <div className="space-y-4">
            {/* Case Header */}
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-ink)] bg-[var(--accent-lavender)] px-2.5 py-0.5 font-mono-tech text-[11px] font-bold text-[var(--ink-primary)]">
                  <Building2 size={12} />
                  <span>{realWorldCase.company}</span>
                </div>
                <h3 className="mt-1.5 font-display text-base font-bold text-[var(--ink-primary)]">
                  {realWorldCase.system}
                </h3>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {realWorldCase.scaleMetrics.map((m) => (
                  <span
                    key={m}
                    className="rounded-md border border-[var(--border-soft)] bg-[var(--bg-page)] px-2 py-1 font-mono-tech text-[10.5px] font-medium text-[var(--ink-secondary)]"
                  >
                    {m}
                  </span>
                ))}
              </div>
            </div>

            {/* Problem / Solution / Outcome */}
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-page)] p-3">
                <div className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400">
                  {t.problem}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {realWorldCase.problem}
                </p>
              </div>
              <div className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-page)] p-3">
                <div className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                  {t.solution}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {realWorldCase.solution}
                </p>
              </div>
              <div className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-page)] p-3">
                <div className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  {t.outcome}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {realWorldCase.outcome}
                </p>
              </div>
            </div>

            {/* TypeScript Implementation Snippet */}
            <div className="overflow-hidden rounded-lg border-[1.5px] border-[var(--border-ink)] bg-[#1B1A17] text-[#F2EFE7]">
              <div className="flex items-center justify-between border-b border-[#33312B] bg-[#252420] px-3.5 py-2">
                <div className="flex items-center gap-2 font-mono-tech text-[11px] text-[#D7D2C5]">
                  <Code2 size={14} className="text-[#A8DF84]" />
                  <span>{realWorldCase.codeTitle}</span>
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="flex items-center gap-1 rounded border border-[#47443C] bg-[#2D2B26] px-2 py-0.5 font-mono-tech text-[10.5px] text-[#F2EFE7] hover:bg-[#3A3832] cursor-pointer"
                >
                  {copied ? <Check size={12} className="text-[#A8DF84]" /> : <Copy size={12} />}
                  <span>{copied ? t.copied : t.copy}</span>
                </button>
              </div>
              <pre className="overflow-x-auto p-3.5 font-mono-tech text-xs leading-relaxed text-[#E9E4D8]">
                <code>{realWorldCase.codeSnippet}</code>
              </pre>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
