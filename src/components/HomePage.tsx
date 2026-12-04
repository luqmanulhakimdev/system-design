import React from 'react';
import {
  ArrowRight,
  BookOpen,
  Building2,
  Compass,
  Cpu,
  Database,
  FileText,
  FlaskConical,
  Folder,
  Layers,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { localizeLesson, localizeModuleTitle } from '../i18n/lessonsId';
import type { Language } from '../i18n/ui';
import type { CourseModule, NavTab } from '../types/curriculum';

interface HomePageProps {
  lang: Language;
  modules: CourseModule[];
  completedLessons: Set<string>;
  onStartLearning: (lessonId?: string) => void;
  onNavigateTab: (tab: NavTab) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  lang,
  modules,
  completedLessons,
  onStartLearning,
  onNavigateTab,
}) => {
  const isId = lang === 'id';
  const totalLessons = modules.reduce(
    (acc, m) =>
      acc +
      m.lessons.length +
      (m.subGroups?.reduce((sAcc, sg) => sAcc + sg.lessons.length, 0) ?? 0),
    0
  );

  return (
    <div className="flex-1 overflow-y-auto">
      {/* Hero Section — Cobalt Field */}
      <section className="iso-grid-bg border-b border-[var(--border-ink)] px-4 py-10 sm:px-6 lg:py-12">
        <div className="mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-12">
          {/* Left Hero Copy */}
          <div className="lg:col-span-7 space-y-5 min-w-0">
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-semibold leading-[1.06] tracking-[var(--tracking-display)] text-[var(--ink-primary)]">
              {isId
                ? 'Pahami System Design Secara Visual Hingga Skala Produksi.'
                : 'Master System Design Visually to Production Scale.'}
            </h1>

            <p className="lead text-sm sm:text-base leading-relaxed text-[var(--ink-secondary)]">
              {isId
                ? 'Pelajari cara merancang server, database, cache, antrean, dan payment platform secara interaktif—lengkap dengan analogi sederhana, aturan penggunaan, dan kode produksi nyata.'
                : 'Explore how servers, databases, caches, queues, and payment platforms fit together through animated isometric flows, clear analogies, trade-off matrices, and production code.'}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onStartLearning('latency-throughput')}
                className="ink-btn key-primary flex items-center gap-2 px-5 py-2.5 font-display text-sm font-semibold cursor-pointer"
              >
                <span>
                  {isId ? 'Mulai Belajar: 01. Fondasi' : 'Start Learning: 01. Foundations'}
                </span>
                <ArrowRight size={16} />
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab('lab')}
                className="ink-btn flex items-center gap-2 px-4 py-2.5 font-display text-sm font-medium cursor-pointer"
              >
                <FlaskConical size={16} />
                <span>{isId ? 'Coba Lab Arsitektur' : 'Try Architecture Lab'}</span>
              </button>
            </div>

            {/* Quick Stats (no middle-dot joining) */}
            <div className="flex flex-wrap items-center gap-6 pt-2 font-mono-tech text-sm text-[var(--ink-muted)] num">
              <span>
                <strong className="text-[var(--ink-primary)]">{modules.length}</strong>{' '}
                {isId ? 'modul' : 'modules'}
              </span>
              <span>
                <strong className="text-[var(--ink-primary)]">{totalLessons}</strong>{' '}
                {isId ? 'materi interaktif' : 'interactive lessons'}
              </span>
              <span>
                <strong className="text-[var(--ink-primary)]">{completedLessons.size}</strong>{' '}
                {isId ? 'selesai' : 'completed'}
              </span>
            </div>
          </div>

          {/* Right: 4-Pillar Method Ledger (ruled rows, no nested cards!) */}
          <div className="lg:col-span-5">
            <div className="ink-card cut-panel overflow-hidden">
              <div className="flex items-center justify-between border-b border-[var(--border-soft)] bg-[var(--bg-panel)] px-4 py-2.5">
                <span className="font-display text-[13px] font-medium text-[var(--ink-secondary)]">
                  {isId ? 'Format setiap materi' : 'Inside every lesson'}
                </span>
                <span className="font-mono-tech text-[13px] font-medium text-[var(--color-accent)]">
                  4-in-1
                </span>
              </div>

              <div className="divide-y divide-[var(--border-soft)]">
                {[
                  {
                    icon: <Layers size={15} />,
                    title: isId ? '1. Diagram Isometrik Hidup' : '1. Animated Isometric Flow',
                    desc: isId
                      ? 'Lihat pergerakan request, response, dan kegagalan secara visual langkah demi langkah.'
                      : 'Watch request, response, and failure packets move across nodes step-by-step.',
                  },
                  {
                    icon: <BookOpen size={15} />,
                    title: isId ? '2. Penjelasan Teknis + Analogi' : '2. Technical + Everyday Analogy',
                    desc: isId
                      ? 'Definisi teknis yang akurat di awal, diikuti analogi sehari-hari yang mudah dicerna.'
                      : 'Precise engineering mechanics first, followed by intuitive everyday analogies.',
                  },
                  {
                    icon: <Compass size={15} />,
                    title: isId ? '3. Kapan Pakai & Trade-Off' : '3. Usage & Trade-off Matrix',
                    desc: isId
                      ? 'Aturan praktis kapan arsitektur ini wajib dipakai, kapan dihindari, dan biayanya.'
                      : 'Clear criteria for when to adopt, when to avoid, and architectural costs.',
                  },
                  {
                    icon: <Building2 size={15} />,
                    title: isId ? '4. Studi Kasus Nyata + Kode' : '4. Real-World Case & Code',
                    desc: isId
                      ? 'Bagaimana Shopify, Netflix, Discord, Stripe, dan Google menerapkannya di produksi.'
                      : 'How Shopify, Netflix, Discord, Stripe, and Google use it with production code.',
                  },
                ].map((item) => (
                  <div key={item.title} className="flex items-start gap-3 px-4 py-3">
                    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-input)] border border-[var(--color-accent)]/30 bg-[var(--color-accent-wash)] text-[var(--color-accent)]">
                      {item.icon}
                    </div>
                    <div>
                      <div className="font-display text-sm font-semibold text-[var(--ink-primary)]">
                        {item.title}
                      </div>
                      <p className="mt-0.5 text-sm leading-relaxed text-[var(--ink-secondary)]">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Body */}
      <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6">
        {/* 3 Core Goals of System Design */}
        <section className="space-y-4">
          <h2 className="font-display text-xl font-semibold text-[var(--ink-primary)]">
            {isId
              ? '3 Pilar Utama Sistem Produksi Modern'
              : '3 Core Pillars of Production Systems'}
          </h2>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="ink-card cut-panel p-5 space-y-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-input)] bg-[var(--color-accent-wash)] text-[var(--color-accent)]">
                <Zap size={17} />
              </div>
              <h3 className="font-display text-base font-semibold text-[var(--ink-primary)]">
                {isId ? 'Kecepatan & Skalabilitas' : 'Speed & Scalability'}
              </h3>
              <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                {isId
                  ? 'Menjaga aplikasi tetap responsif di bawah 50 ms saat pengguna melonjak dari ratusan menjadi jutaan lewat Caching, CDN, dan Load Balancing.'
                  : 'Keep responses sub-50ms as traffic grows from hundreds to millions via Caching, CDNs, Stateless Services, and Load Balancing.'}
              </p>
            </div>

            <div className="ink-card cut-panel p-5 space-y-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-input)] bg-[var(--color-accent-wash)] text-[var(--color-accent)]">
                <ShieldCheck size={17} />
              </div>
              <h3 className="font-display text-base font-semibold text-[var(--ink-primary)]">
                {isId ? 'Ketahanan & Keamanan' : 'Reliability & Security'}
              </h3>
              <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                {isId
                  ? 'Mencegah error berantai dan kebocoran data dengan Multi-AZ Failover, Timeouts, Rate Limiting, Circuit Breaker, JWT, dan Enkripsi.'
                  : 'Prevent cascading outages and breaches with Multi-AZ Failover, Timeouts, Rate Limiting, Circuit Breakers, AuthZ, and Encryption.'}
              </p>
            </div>

            <div className="ink-card cut-panel p-5 space-y-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-input)] bg-[var(--color-accent-wash)] text-[var(--color-accent)]">
                <Database size={17} />
              </div>
              <h3 className="font-display text-base font-semibold text-[var(--ink-primary)]">
                {isId ? 'Integritas Data & Arsitektur' : 'Data Integrity & Architecture'}
              </h3>
              <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
                {isId
                  ? 'Memilih SQL vs NoSQL, Indexing, Sharding, Isolasi Transaksi ACID, Eventual Consistency, hingga Sagas di arsitektur Microservices.'
                  : 'Master SQL vs NoSQL, Indexing, Sharding, ACID Isolation, Eventual Consistency, and Sagas across Microservices.'}
              </p>
            </div>
          </div>
        </section>

        {/* Complete Curriculum Summary */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="font-display text-xl font-semibold text-[var(--ink-primary)]">
              {isId
                ? `Apa Saja yang Akan Anda Pelajari (${modules.length} Modul)`
                : `Everything Covered in This Documentation (${modules.length} Modules)`}
            </h2>
            <span className="font-display text-xs text-[var(--ink-muted)]">
              {isId
                ? 'Klik topik mana saja untuk langsung membuka materi'
                : 'Click any topic below to jump straight in'}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {modules.map((mod) => {
              const modLessonCount =
                mod.lessons.length +
                (mod.subGroups?.reduce((acc, sg) => acc + sg.lessons.length, 0) ?? 0);

              return (
                <div key={mod.id} className="ink-card cut-panel p-4 space-y-3">
                  <div className="flex items-center justify-between border-b border-[var(--border-soft)] pb-2.5">
                    <div className="flex items-center gap-2.5">
                      <Folder
                        size={16}
                        style={{ color: mod.folderColor, fill: mod.folderColor }}
                      />
                      <span className="font-display text-base font-semibold text-[var(--ink-primary)]">
                        {mod.number}. {localizeModuleTitle(mod, lang)}
                      </span>
                    </div>
                    <span className="font-mono-tech text-xs text-[var(--ink-muted)] num">
                      {modLessonCount} {isId ? 'materi' : 'lessons'}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {mod.lessons.map((rawLesson) => {
                      const lesson = localizeLesson(rawLesson, lang);
                      const isDone = completedLessons.has(lesson.id);
                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          onClick={() => onStartLearning(lesson.id)}
                          className={`rounded-[var(--radius-input)] border px-2.5 py-1 text-[13px] font-medium transition-colors cursor-pointer ${
                            isDone
                              ? 'border-[var(--color-accent)] bg-[var(--color-accent-wash)] text-[var(--color-accent)]'
                              : 'border-[var(--border-soft)] bg-[var(--bg-panel)] text-[var(--ink-secondary)] hover:border-[var(--border-ink)] hover:text-[var(--ink-primary)]'
                          }`}
                        >
                          {lesson.title}
                        </button>
                      );
                    })}
                  </div>

                  {mod.subGroups?.map((sg) => (
                    <div key={sg.id} className="border-t border-[var(--border-soft)] pt-2.5 space-y-2">
                      <div className="flex items-center gap-1.5 font-display text-[13px] font-semibold text-[var(--ink-primary)]">
                        <Folder
                          size={14}
                          style={{
                            color: sg.folderColor ?? mod.folderColor,
                            fill: sg.folderColor ?? mod.folderColor,
                          }}
                        />
                        <span>{sg.title}</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {sg.lessons.map((rawLesson) => {
                          const lesson = localizeLesson(rawLesson, lang);
                          const isDone = completedLessons.has(lesson.id);
                          return (
                            <button
                              key={lesson.id}
                              type="button"
                              onClick={() => onStartLearning(lesson.id)}
                              className={`rounded-[var(--radius-input)] border px-2.5 py-1 text-[13px] font-medium transition-colors cursor-pointer ${
                                isDone
                                  ? 'border-[var(--color-accent)] bg-[var(--color-accent-wash)] text-[var(--color-accent)]'
                                  : 'border-[var(--border-soft)] bg-[var(--bg-panel)] text-[var(--ink-secondary)] hover:border-[var(--border-ink)] hover:text-[var(--ink-primary)]'
                              }`}
                            >
                              {lesson.title}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </section>

        {/* Interactive Tools Strip */}
        <section className="grid gap-4 md:grid-cols-3 pb-4">
          <button
            type="button"
            onClick={() => onNavigateTab('practice')}
            className="ink-card cut-panel p-5 text-left hover:border-[var(--color-accent)] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2 font-display text-[13px] font-medium text-[var(--color-accent)]">
              <Cpu size={16} />
              <span>{isId ? 'Tantangan Kasus' : 'Case Challenges'}</span>
            </div>
            <div className="mt-1.5 font-display text-base font-semibold text-[var(--ink-primary)]">
              {isId ? 'Uji Intuisi Arsitektur' : 'Architecture Decision Scenarios'}
            </div>
            <p className="mt-1 text-sm leading-relaxed text-[var(--ink-secondary)]">
              {isId
                ? 'Jawab studi kasus nyata dan lihat mengapa satu pola lebih tepat dibanding yang lain.'
                : 'Test your instincts on real trade-offs, bottlenecks, and failure scenarios.'}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('lab')}
            className="ink-card cut-panel p-5 text-left hover:border-[var(--color-accent)] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2 font-display text-[13px] font-medium text-[var(--color-accent)]">
              <FlaskConical size={16} />
              <span>{isId ? 'Lab Arsitektur' : 'Architecture Lab'}</span>
            </div>
            <div className="mt-1.5 font-display text-base font-semibold text-[var(--ink-primary)]">
              {isId ? 'Simulator Kapasitas RPS' : 'Interactive Capacity Simulator'}
            </div>
            <p className="mt-1 text-sm leading-relaxed text-[var(--ink-secondary)]">
              {isId
                ? 'Naikkan trafik hingga 65.000 req/s dan lihat efek Redis, Replicas, dan Queue secara langsung.'
                : 'Crank traffic up to 65,000 req/s and watch how Redis, Replicas, and Queues absorb load.'}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('cheatsheets')}
            className="ink-card cut-panel p-5 text-left hover:border-[var(--color-accent)] transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2 font-display text-[13px] font-medium text-[var(--color-accent)]">
              <FileText size={16} />
              <span>{isId ? 'Buku Saku' : 'Field Guide'}</span>
            </div>
            <div className="mt-1.5 font-display text-base font-semibold text-[var(--ink-primary)]">
              {isId ? 'Angka Latensi & Matriks DB' : 'Latency & DB Reference'}
            </div>
            <p className="mt-1 text-sm leading-relaxed text-[var(--ink-secondary)]">
              {isId
                ? 'Referensi angka latensi, aturan estimasi kapasitas, dan matriks pemilihan database.'
                : 'Keep latency numbers, capacity estimation rules, and DB matrices at your fingertips.'}
            </p>
          </button>
        </section>
      </div>
    </div>
  );
};
