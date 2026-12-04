import React, { useMemo, useState } from 'react';
import { Activity, Database, Layers, Server, ShieldCheck, Zap } from 'lucide-react';
import type { Language } from '../i18n/ui';
import { UI_TEXT } from '../i18n/ui';

interface DesignLabViewProps {
  lang: Language;
}

interface LabToggle {
  id: string;
  label: Record<Language, string>;
  description: Record<Language, string>;
  icon: React.ReactNode;
}

const BUILDING_BLOCKS: LabToggle[] = [
  {
    id: 'lb',
    label: {
      en: 'L7 Load Balancer + 3x App',
      id: 'L7 Load Balancer + 3x Server App',
    },
    description: {
      en: 'Distributes traffic horizontally & removes crashed nodes.',
      id: 'Membagi trafik secara horizontal & menyingkirkan server yang mati.',
    },
    icon: <Server size={15} />,
  },
  {
    id: 'cache',
    label: {
      en: 'Redis Cache-Aside',
      id: 'Redis Cache-Aside',
    },
    description: {
      en: 'Absorbs 90% of hot reads in < 1 ms.',
      id: 'Menyerap 90% pembacaan data populer dalam < 1 ms.',
    },
    icon: <Zap size={15} />,
  },
  {
    id: 'replicas',
    label: {
      en: '2x DB Read Replicas',
      id: '2x DB Read Replicas',
    },
    description: {
      en: 'Offloads SELECT queries from the primary database.',
      id: 'Mengalihkan query SELECT dari database utama.',
    },
    icon: <Database size={15} />,
  },
  {
    id: 'queue',
    label: {
      en: 'Kafka Async Queue',
      id: 'Kafka Async Queue',
    },
    description: {
      en: 'Buffers background jobs & smooths 10x traffic bursts.',
      id: 'Menampung antrean tugas latar belakang & meredam lonjakan 10x.',
    },
    icon: <Layers size={15} />,
  },
  {
    id: 'cb',
    label: {
      en: 'Rate Limiter + Circuit Breaker',
      id: 'Rate Limiter + Circuit Breaker',
    },
    description: {
      en: 'Blocks abuse (429) and isolates slow dependencies.',
      id: 'Memblokir spam (429) dan mengisolasi layanan yang melambat.',
    },
    icon: <ShieldCheck size={15} />,
  },
];

export const DesignLabView: React.FC<DesignLabViewProps> = ({ lang }) => {
  const [rps, setRps] = useState(12000);
  const [enabled, setEnabled] = useState<Set<string>>(() => new Set(['lb', 'cache']));
  const t = UI_TEXT[lang].lab;

  const toggleBlock = (id: string) => {
    setEnabled((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const sim = useMemo(() => {
    const hasLb = enabled.has('lb');
    const hasCache = enabled.has('cache');
    const hasReplicas = enabled.has('replicas');
    const hasQueue = enabled.has('queue');
    const hasCb = enabled.has('cb');

    const maxCapacity =
      (hasLb ? 15000 : 4000) *
      (hasCache ? 2.8 : 1) *
      (hasReplicas ? 1.5 : 1) *
      (hasQueue ? 1.3 : 1);

    const loadRatio = rps / maxCapacity;
    const p99LatencyMs = Math.round(
      (hasCache ? 12 : 85) * (loadRatio > 0.9 ? 1 + (loadRatio - 0.9) * 8 : 1)
    );
    const dbCpu = Math.min(
      100,
      Math.round((rps / (hasCache ? 1800 : 350)) * (hasReplicas ? 0.45 : 1))
    );

    const availability =
      loadRatio > 1.15
        ? hasCb
          ? lang === 'id'
            ? '99.2% (membuang beban berlebih)'
            : '99.2% (shedding excess)'
          : lang === 'id'
            ? '84.0% (crash berantai!)'
            : '84.0% (cascading crash!)'
        : hasLb
          ? '99.99%'
          : '99.5% (SPOF)';

    return {
      maxCapacity: Math.round(maxCapacity),
      p99LatencyMs,
      dbCpu,
      availability,
      isOverloaded: loadRatio > 1.0,
    };
  }, [rps, enabled, lang]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 space-y-6">
      <div className="border-b border-[var(--border-soft)] pb-4">
        <h1 className="font-display text-2xl font-semibold text-[var(--ink-primary)]">
          {t.title}
        </h1>
        <p className="mt-1.5 text-sm text-[var(--ink-secondary)]">{t.subtitle}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Controls */}
        <div className="ink-card cut-panel p-5 lg:col-span-5 space-y-5">
          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="rps-slider"
                className="font-display text-[13px] font-semibold text-[var(--ink-primary)]"
              >
                {t.traffic}
              </label>
              <span className="rounded-[var(--radius-input)] border border-[var(--color-accent)] bg-[var(--color-accent-wash)] px-2 py-0.5 font-mono-tech text-xs font-medium text-[var(--color-accent)] num">
                {rps.toLocaleString()} req/s
              </span>
            </div>
            <input
              id="rps-slider"
              type="range"
              min={1000}
              max={65000}
              step={1000}
              value={rps}
              onChange={(e) => setRps(Number(e.target.value))}
              className="mt-2.5 w-full accent-[var(--color-accent)] cursor-pointer"
            />
            <div className="flex justify-between font-mono-tech text-[11px] text-[var(--ink-muted)] num">
              <span>1k rps</span>
              <span>30k rps</span>
              <span>65k rps</span>
            </div>
          </div>

          <div className="space-y-2 border-t border-[var(--border-soft)] pt-4">
            <div className="font-display text-xs font-medium text-[var(--ink-muted)]">
              {t.components.toLowerCase()}
            </div>
            {BUILDING_BLOCKS.map((b) => {
              const active = enabled.has(b.id);
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => toggleBlock(b.id)}
                  className={`flex w-full items-start gap-3 rounded-[var(--radius-input)] border p-3 text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-[var(--color-accent)] bg-[var(--color-accent-wash)] text-[var(--ink-primary)]'
                      : 'border-[var(--border-soft)] bg-[var(--bg-panel)] text-[var(--ink-secondary)] hover:border-[var(--border-ink)]'
                  }`}
                >
                  <div className={`mt-0.5 shrink-0 ${active ? 'text-[var(--color-accent)]' : ''}`}>
                    {b.icon}
                  </div>
                  <div>
                    <div className="font-display text-sm font-semibold">{b.label[lang]}</div>
                    <div className="mt-0.5 text-[13px] opacity-85">{b.description[lang]}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Telemetry (Ruled grid — no nested cards!) */}
        <div className="ink-card cut-panel iso-grid-bg p-5 lg:col-span-7 flex flex-col justify-between gap-5">
          <div className="flex items-center justify-between border-b border-[var(--border-soft)] pb-3">
            <div className="flex items-center gap-2 font-display text-sm font-semibold text-[var(--ink-primary)]">
              <Activity size={15} className="text-[var(--color-accent)]" />
              <span>{t.telemetry}</span>
            </div>
            <span
              className={`font-display text-xs font-semibold ${
                sim.isOverloaded ? 'text-[var(--status-err)]' : 'text-[var(--status-ok)]'
              }`}
            >
              {sim.isOverloaded ? t.bottleneck.toLowerCase() : t.healthy.toLowerCase()}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 border border-[var(--border-soft)] bg-[var(--bg-surface)] divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-soft)]">
            <div className="p-4 border-b border-[var(--border-soft)]">
              <div className="font-display text-xs text-[var(--ink-muted)]">
                {t.maxCap}
              </div>
              <div className="mt-1 font-mono-tech text-xl font-medium text-[var(--ink-primary)] num">
                {sim.maxCapacity.toLocaleString()} req/s
              </div>
            </div>

            <div className="p-4 border-b border-[var(--border-soft)]">
              <div className="font-display text-xs text-[var(--ink-muted)]">
                {t.p99.toLowerCase()}
              </div>
              <div
                className={`mt-1 font-mono-tech text-xl font-medium num ${
                  sim.p99LatencyMs > 120 ? 'text-[var(--status-err)]' : 'text-[var(--status-ok)]'
                }`}
              >
                {sim.p99LatencyMs} ms
              </div>
            </div>

            <div className="p-4">
              <div className="font-display text-xs text-[var(--ink-muted)]">
                {t.dbCpu.toLowerCase()}
              </div>
              <div className="mt-1.5 flex items-center gap-3">
                <span className="font-mono-tech text-xl font-medium text-[var(--ink-primary)] num">
                  {sim.dbCpu}%
                </span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full border border-[var(--border-ink)] bg-[var(--bg-panel)]">
                  <div
                    className={`h-full ${
                      sim.dbCpu > 80 ? 'bg-[var(--status-err)]' : 'bg-[var(--color-accent)]'
                    }`}
                    style={{ width: `${sim.dbCpu}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="p-4">
              <div className="font-display text-xs text-[var(--ink-muted)]">
                {t.sla.toLowerCase()}
              </div>
              <div className="mt-1 font-mono-tech text-base font-medium text-[var(--ink-primary)] num">
                {sim.availability}
              </div>
            </div>
          </div>

          <div className="border-t border-[var(--border-soft)] bg-[var(--bg-surface)]/95 p-4 text-sm leading-relaxed text-[var(--ink-secondary)]">
            <strong className="text-[var(--ink-primary)]">{t.noteLabel}</strong>{' '}
            {!enabled.has('cache') && rps > 8000
              ? t.noteNoCache
              : sim.isOverloaded
                ? t.noteOverload
                : t.noteHealthy}
          </div>
        </div>
      </div>
    </div>
  );
};
