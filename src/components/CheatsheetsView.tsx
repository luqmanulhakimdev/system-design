import React from 'react';
import { Clock, Cpu, Database, HardDrive, Shield } from 'lucide-react';
import type { Language } from '../i18n/ui';
import { UI_TEXT } from '../i18n/ui';

interface CheatsheetsViewProps {
  lang: Language;
}

const LATENCY_NUMBERS: { op: Record<Language, string>; time: string }[] = [
  { op: { en: 'L1 cache reference', id: 'Akses cache L1 CPU' }, time: '0.5 ns' },
  { op: { en: 'Mutex lock / unlock', id: 'Kunci Mutex lock / unlock' }, time: '25 ns' },
  { op: { en: 'Main memory (RAM) reference', id: 'Baca memori utama (RAM)' }, time: '100 ns' },
  { op: { en: 'Redis / Memcached local network read', id: 'Baca Redis / Memcached jaringan lokal' }, time: '0.5 ms' },
  { op: { en: 'SSD random read (4 KB)', id: 'Baca acak SSD (4 KB)' }, time: '150 µs' },
  { op: { en: 'Postgres indexed SELECT (same AZ)', id: 'Postgres SELECT ber-index (1 zona)' }, time: '1–5 ms' },
  { op: { en: 'Same-datacenter network round trip', id: 'Bolak-balik jaringan dalam 1 data center' }, time: '0.5 ms' },
  { op: { en: 'Cross-continent packet (US West -> EU)', id: 'Paket lintas benua (AS -> Eropa)' }, time: '150 ms' },
];

const DB_MATRIX: {
  type: string;
  use: Record<Language, string>;
  avoid: Record<Language, string>;
}[] = [
  {
    type: 'Relational (PostgreSQL)',
    use: {
      en: 'ACID transactions, complex JOINs, billing, user accounts',
      id: 'Transaksi ACID, JOIN kompleks, pembayaran, akun user',
    },
    avoid: {
      en: 'Massive unstructured append-only time-series logs',
      id: 'Log time-series raksasa tanpa struktur relasi',
    },
  },
  {
    type: 'Key-Value (Redis)',
    use: {
      en: 'Sub-ms caching, rate limiting, sessions, leaderboards',
      id: 'Caching sub-ms, rate limiting, sesi login, leaderboard',
    },
    avoid: {
      en: 'Primary source of truth for large relational datasets',
      id: 'Penyimpanan utama untuk dataset relasional besar',
    },
  },
  {
    type: 'Wide-Column (Cassandra)',
    use: {
      en: 'High write throughput, chat history, IoT telemetry',
      id: 'Throughput tulis tinggi, riwayat chat, telemetri IoT',
    },
    avoid: {
      en: 'Ad-hoc queries across unindexed columns',
      id: 'Query filter bebas lintas kolom tanpa index',
    },
  },
  {
    type: 'Search Engine (Elasticsearch)',
    use: {
      en: 'Full-text search, autocomplete, log analytics',
      id: 'Pencarian teks penuh, autocomplete, analitik log',
    },
    avoid: {
      en: 'Primary transactional database (eventual consistency)',
      id: 'Database transaksional utama (konsistensi eventual)',
    },
  },
];

export const CheatsheetsView: React.FC<CheatsheetsViewProps> = ({ lang }) => {
  const t = UI_TEXT[lang].cheatsheets;
  const isId = lang === 'id';

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 space-y-5">
      <div className="ink-card p-5">
        <div className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
          {t.kicker}
        </div>
        <h1 className="mt-1 font-display text-2xl font-bold text-[var(--ink-primary)]">
          {t.title}
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-secondary)]">{t.subtitle}</p>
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
              <div key={row.op.en} className="flex items-center justify-between py-2 text-xs">
                <span className="text-[var(--ink-secondary)]">{row.op[lang]}</span>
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
              <strong className="text-[var(--ink-primary)]">
                {isId ? '1 Hari = 86.400 detik (~10⁵ detik)' : '1 Day = 86,400 sec (~10⁵ sec)'}
              </strong>
              <p className="mt-0.5">
                {isId
                  ? '100 juta request/hari ≈ 1.150 req/detik rata-rata (3x–5x saat jam puncak).'
                  : '100M requests/day ≈ 1,150 req/sec average (3x–5x at peak).'}
              </p>
            </div>
            <div className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-page)] p-3">
              <strong className="text-[var(--ink-primary)]">
                {isId ? 'Angka Ketersediaan (Nines)' : 'Availability Nines'}
              </strong>
              <p className="mt-0.5">
                {isId
                  ? '99,9% = 8,7 jam/tahun downtime · 99,99% = 52 menit/tahun.'
                  : '99.9% = 8.7 hours/year downtime · 99.99% = 52 mins/year.'}
              </p>
            </div>
            <div className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-page)] p-3">
              <strong className="text-[var(--ink-primary)]">
                {isId ? 'Aturan Cache 80/20' : '80/20 Cache Sizing'}
              </strong>
              <p className="mt-0.5">
                {isId
                  ? 'Simpan 20% data baca paling populer di memori Redis.'
                  : 'Cache the hottest 20% of daily read data in Redis RAM.'}
              </p>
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
                  <td className="px-5 py-3 text-[var(--ink-secondary)]">{row.use[lang]}</td>
                  <td className="px-5 py-3 text-[var(--ink-secondary)]">{row.avoid[lang]}</td>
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
            <li>
              •{' '}
              {isId
                ? 'Timeout eksplisit di setiap panggilan HTTP/gRPC/DB keluar'
                : 'Explicit timeouts on every outbound HTTP/gRPC/DB call'}
            </li>
            <li>
              •{' '}
              {isId
                ? 'Retry terbatas dengan exponential backoff + jitter'
                : 'Bounded retries with exponential backoff + jitter'}
            </li>
            <li>
              •{' '}
              {isId
                ? 'Idempotency key pada seluruh endpoint pembayaran & tulis'
                : 'Idempotency keys on all payment & write endpoints'}
            </li>
          </ul>
        </div>
        <div className="ink-card-soft p-4">
          <div className="flex items-center gap-2 font-mono-tech text-xs font-bold uppercase text-[var(--ink-primary)]">
            <HardDrive size={14} />
            <span>{t.obsTitle}</span>
          </div>
          <ul className="mt-2 space-y-1.5 text-xs text-[var(--ink-secondary)]">
            <li>
              •{' '}
              {isId
                ? 'Log JSON terstruktur dengan korelasi trace_id'
                : 'Structured JSON logs with trace_id correlation'}
            </li>
            <li>
              •{' '}
              {isId
                ? 'Metrik RED: Rate, Errors, Duration (P50, P95, P99)'
                : 'RED metrics: Rate, Errors, Duration (P50, P95, P99)'}
            </li>
            <li>
              •{' '}
              {isId
                ? 'Rollback canary otomatis saat error 5xx melewati SLO'
                : 'Automated canary rollback on 5xx SLO burn'}
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
