import React, { useState } from 'react';
import {
  BookOpen,
  Building2,
  Check,
  CheckCircle2,
  Code2,
  Compass,
  Copy,
  Lightbulb,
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
    <section className="ink-card cut-panel overflow-hidden">
      {/* Tab Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-soft)] bg-[var(--bg-panel)] px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveTab('explanation')}
            className={`flex items-center gap-1.5 rounded-[var(--radius-input)] px-3 py-1.5 font-display text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'explanation'
                ? 'border border-[var(--color-accent)] bg-[var(--color-accent-wash)] text-[var(--color-accent)]'
                : 'border border-transparent text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)]'
            }`}
          >
            <BookOpen size={14} />
            <span>{t.tabExplanation}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('usage')}
            className={`flex items-center gap-1.5 rounded-[var(--radius-input)] px-3 py-1.5 font-display text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'usage'
                ? 'border border-[var(--color-accent)] bg-[var(--color-accent-wash)] text-[var(--color-accent)]'
                : 'border border-transparent text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)]'
            }`}
          >
            <Compass size={14} />
            <span>{t.tabUsage}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('realworld')}
            className={`flex items-center gap-1.5 rounded-[var(--radius-input)] px-3 py-1.5 font-display text-xs font-medium transition-colors cursor-pointer ${
              activeTab === 'realworld'
                ? 'border border-[var(--color-accent)] bg-[var(--color-accent-wash)] text-[var(--color-accent)]'
                : 'border border-transparent text-[var(--ink-secondary)] hover:bg-[var(--bg-hover)]'
            }`}
          >
            <Building2 size={14} />
            <span>
              {t.tabRealWorld}: {realWorldCase.company}
            </span>
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <div className="p-4 sm:p-6">
        {activeTab === 'explanation' && (() => {
          const paragraphs = documentation.explanation.split('\n\n').filter(Boolean);
          const technicalPara = paragraphs[0] ?? '';
          const analogyPara = paragraphs.slice(1).join('\n\n');

          return (
            <div className="space-y-6">
              <div className="space-y-4">
                <h3 className="font-display text-xs font-semibold text-[var(--ink-muted)]">
                  {t.overview.toLowerCase()}
                </h3>

                {/* Technical Overview with Cobalt Left Rule */}
                <div className="border-l-2 border-[var(--color-accent)] pl-4">
                  <p className="max-w-none text-sm sm:text-[15px] leading-relaxed text-[var(--ink-primary)]">
                    {technicalPara}
                  </p>
                </div>

                {/* Everyday Analogy Callout (when present) */}
                {analogyPara && (
                  <div className="rounded-[var(--radius-input)] border border-[var(--color-accent)]/25 bg-[var(--color-accent-wash)] p-4">
                    <div className="flex items-center gap-1.5 font-display text-xs font-semibold text-[var(--color-accent)]">
                      <Lightbulb size={14} />
                      <span>{lang === 'id' ? 'Analogi Sederhana' : 'Intuitive Analogy'}</span>
                    </div>
                    <p className="mt-1.5 max-w-none text-xs sm:text-[13.5px] leading-relaxed text-[var(--ink-primary)]">
                      {analogyPara}
                    </p>
                  </div>
                )}
              </div>

              <div className="border-t border-[var(--border-soft)] pt-5">
                <h4 className="font-display text-xs font-semibold text-[var(--ink-muted)]">
                  {t.mechanics.toLowerCase()}
                </h4>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {documentation.coreMechanics.map((item, idx) => (
                    <div
                      key={item}
                      className="flex items-start gap-3 rounded-[var(--radius-input)] border border-[var(--border-soft)] bg-[var(--bg-panel)] p-3"
                    >
                      <span className="font-mono-tech text-xs font-semibold text-[var(--color-accent)] num">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <p className="max-w-none text-xs sm:text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                        {item}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })()}

        {activeTab === 'usage' && (
          <div className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2 border-b border-[var(--border-soft)] pb-4">
              <div>
                <div className="flex items-center gap-1.5 font-display text-xs font-semibold text-[var(--status-ok)]">
                  <CheckCircle2 size={14} />
                  <span>{t.whenToUse.toLowerCase()}</span>
                </div>
                <ul className="mt-2 space-y-2">
                  {documentation.whenToUse.map((item) => (
                    <li key={item} className="text-xs leading-relaxed text-[var(--ink-primary)]">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <div className="flex items-center gap-1.5 font-display text-xs font-semibold text-[var(--status-err)]">
                  <XCircle size={14} />
                  <span>{t.whenToAvoid.toLowerCase()}</span>
                </div>
                <ul className="mt-2 space-y-2">
                  {documentation.whenToAvoid.map((item) => (
                    <li key={item} className="text-xs leading-relaxed text-[var(--ink-primary)]">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-1.5 font-display text-xs font-medium text-[var(--ink-muted)]">
                <Scale size={14} />
                <span>{t.tradeoffMatrix.toLowerCase()}</span>
              </div>
              <div className="mt-2 overflow-x-auto border-y border-[var(--border-soft)]">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[var(--bg-panel)] font-display text-xs font-medium text-[var(--ink-secondary)]">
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
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-soft)] pb-3">
              <div>
                <div className="inline-flex items-center gap-1.5 font-display text-xs font-semibold text-[var(--color-accent)]">
                  <Building2 size={13} />
                  <span>{realWorldCase.company}</span>
                </div>
                <h3 className="mt-1 font-display text-base font-semibold text-[var(--ink-primary)]">
                  {realWorldCase.system}
                </h3>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {realWorldCase.scaleMetrics.map((m) => (
                  <span
                    key={m}
                    className="rounded-[var(--radius-input)] border border-[var(--border-soft)] bg-[var(--bg-panel)] px-2 py-1 font-mono-tech text-[11px] text-[var(--ink-secondary)] num"
                  >
                    {m}
                  </span>
                ))}
              </div>
            </div>

            {/* Problem / Solution / Outcome as ruled columns (no nested cards) */}
            <div className="grid gap-4 sm:grid-cols-3 border-b border-[var(--border-soft)] pb-4">
              <div>
                <div className="font-display text-xs font-semibold text-[var(--status-err)]">
                  {t.problem.toLowerCase()}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {realWorldCase.problem}
                </p>
              </div>
              <div>
                <div className="font-display text-xs font-semibold text-[var(--color-accent)]">
                  {t.solution.toLowerCase()}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {realWorldCase.solution}
                </p>
              </div>
              <div>
                <div className="font-display text-xs font-semibold text-[var(--status-ok)]">
                  {t.outcome.toLowerCase()}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {realWorldCase.outcome}
                </p>
              </div>
            </div>

            {/* Cobalt Graphite Code Panel */}
            <div className="overflow-hidden rounded-[var(--radius-input)] border border-[var(--color-graphite-2)] bg-[var(--color-graphite)] text-[var(--color-graphite-ink)]">
              <div className="flex items-center justify-between border-b border-[var(--color-graphite-2)] bg-[var(--color-graphite-2)] px-3.5 py-2">
                <div className="flex items-center gap-2 font-mono-tech text-xs text-[var(--color-graphite-ink)]">
                  <Code2 size={14} className="text-[var(--color-accent-2)]" />
                  <span>{realWorldCase.codeTitle}</span>
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="flex items-center gap-1 rounded border border-[var(--color-graphite-muted)]/40 bg-[var(--color-graphite)] px-2 py-0.5 font-display text-xs text-[var(--color-graphite-ink)] hover:border-[var(--color-accent-2)] transition-colors cursor-pointer"
                >
                  {copied ? (
                    <Check size={12} className="text-[var(--color-accent-2)]" />
                  ) : (
                    <Copy size={12} />
                  )}
                  <span>{copied ? t.copied : t.copy}</span>
                </button>
              </div>
              <pre className="overflow-x-auto p-3.5 font-mono-tech text-xs leading-relaxed text-[var(--color-graphite-ink)]">
                <code>{realWorldCase.codeSnippet}</code>
              </pre>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
