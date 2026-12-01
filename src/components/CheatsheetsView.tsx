import React from 'react';
import { Clock, Cpu, Database, HardDrive, Shield } from 'lucide-react';
import type { Language } from '../i18n/ui';
import { UI_TEXT } from '../i18n/ui';

interface CheatsheetsViewProps {
  lang: Language;
}

const LATENCY_NUMBERS = [
  { op: 'L1 cache reference', time: '0.5 ns' },
  { op: 'Mutex lock / unlock', time: '25 ns' },
  { op: 'Main memory (RAM) reference', time: '100 ns' },
  { op: 'Redis / Memcached local network read', time: '0.5 ms' },
  { op: 'SSD random read (4 KB)', time: '150 µs' },
  { op: 'Postgres indexed SELECT (same AZ)', time: '1–5 ms' },
  { op: 'Same-datacenter network round trip', time: '0.5 ms' },
  { op: 'Cross-continent packet (US West -> EU)', time: '150 ms' },
];

const DB_MATRIX = [
  {
    type: 'Relational (PostgreSQL)',
    use: 'ACID transactions, complex JOINs, billing, user accounts',
    avoid: 'Massive unstructured append-only time-series logs',
  },
  {
    type: 'Key-Value (Redis)',
    use: 'Sub-ms caching, rate limiting, sessions, leaderboards',
    avoid: 'Primary source of truth for large relational datasets',
  },
  {
    type: 'Wide-Column (Cassandra)',
    use: 'High write throughput, chat history, IoT telemetry',
    avoid: 'Ad-hoc queries across unindexed columns',
  },
  {
    type: 'Search Engine (Elasticsearch)',
    use: 'Full-text search, autocomplete, log analytics',
    avoid: 'Primary transactional database (eventual consistency)',
  },
];

export const CheatsheetsView: React.FC<CheatsheetsViewProps> = ({ lang }) => {
  const t = UI_TEXT[lang].cheatsheets;
  return (
    <div className="mx-auto max-w-5xl px-4 py-6 space-y-5">
      <div className="ink-card p-5">
        <div className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
          {t.kicker}
        </div>
        <h1 className="mt-1 font-display text-2xl font-bold text-[var(--ink-primary)]">
          {t.title}
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-secondary)]">
          {t.subtitle}
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {/* Latency Numbers */}
        <div className="ink-card p-5">
          <div className="flex items-center gap-2 font-mono-tech text-xs font-bold uppercase text-[var(--ink-primary)]">
            <Clock size={15} />
            <span>{t.latencyTitle}</span>
          </div>
          <div className="mt-3 divide-y divide-[var(--border-soft)]">
            {LATENCY_NUMBERS.map((row) => (
              <div key={row.op} className="flex items-center justify-between py-2 text-xs">
                <span className="text-[var(--ink-secondary)]">{row.op}</span>
                <span className="rounded bg-[var(--bg-panel)] px-2 py-0.5 font-mono-tech font-bold text-[var(--ink-primary)]">
                  {row.time}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Back-of-the-envelope capacity */}
        <div className="ink-card p-5 space-y-3.5">
          <div className="flex items-center gap-2 font-mono-tech text-xs font-bold uppercase text-[var(--ink-primary)]">
            <Cpu size={15} />
            <span>{t.rulesTitle}</span>
          </div>
          <div className="space-y-2.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
            <div className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-page)] p-3">
              <strong className="text-[var(--ink-primary)]">1 Day = 86,400 sec (~10⁵ sec)</strong>
              <p className="mt-0.5">100M requests/day ≈ 1,150 req/sec average (3x–5x at peak).</p>
            </div>
            <div className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-page)] p-3">
              <strong className="text-[var(--ink-primary)]">Availability Nines</strong>
              <p className="mt-0.5">99.9% = 8.7 hours/year downtime · 99.99% = 52 mins/year.</p>
            </div>
            <div className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-page)] p-3">
              <strong className="text-[var(--ink-primary)]">80/20 Cache Sizing</strong>
              <p className="mt-0.5">Cache the hottest 20% of daily read data in Redis RAM.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Database Selection Matrix */}
      <div className="ink-card overflow-hidden">
        <div className="flex items-center gap-2 border-b border-[var(--border-soft)] bg-[var(--bg-panel)] px-5 py-3 font-mono-tech text-xs font-bold uppercase text-[var(--ink-primary)]">
          <Database size={15} />
          <span>{t.dbTitle}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[var(--border-soft)] bg-[var(--bg-page)] font-mono-tech text-[11px] uppercase text-[var(--ink-muted)]">
              <tr>
                <th className="px-5 py-2.5">{t.storeType}</th>
                <th className="px-5 py-2.5">{t.bestFor}</th>
                <th className="px-5 py-2.5">{t.avoidWhen}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-soft)]">
              {DB_MATRIX.map((row) => (
                <tr key={row.type}>
                  <td className="px-5 py-3 font-semibold text-[var(--ink-primary)]">{row.type}</td>
                  <td className="px-5 py-3 text-[var(--ink-secondary)]">{row.use}</td>
                  <td className="px-5 py-3 text-[var(--ink-secondary)]">{row.avoid}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Production Readiness Checklist */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="ink-card-soft p-4">
          <div className="flex items-center gap-2 font-mono-tech text-xs font-bold uppercase text-[var(--ink-primary)]">
            <Shield size={14} />
            <span>{t.resilienceTitle}</span>
          </div>
          <ul className="mt-2 space-y-1.5 text-xs text-[var(--ink-secondary)]">
            <li>• Explicit timeouts on every outbound HTTP/gRPC/DB call</li>
            <li>• Bounded retries with exponential backoff + jitter</li>
            <li>• Idempotency keys on all payment & write endpoints</li>
          </ul>
        </div>
        <div className="ink-card-soft p-4">
          <div className="flex items-center gap-2 font-mono-tech text-xs font-bold uppercase text-[var(--ink-primary)]">
            <HardDrive size={14} />
            <span>{t.obsTitle}</span>
          </div>
          <ul className="mt-2 space-y-1.5 text-xs text-[var(--ink-secondary)]">
            <li>• Structured JSON logs with `trace_id` correlation</li>
            <li>• RED metrics: Rate, Errors, Duration (p50, p95, p99)</li>
            <li>• Automated canary rollback on 5xx SLO burn</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
