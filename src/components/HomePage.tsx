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
  Sparkles,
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
      {/* Hero Section */}
      <section className="iso-grid-bg border-b-[1.5px] border-[var(--border-ink)] px-4 py-10 sm:px-6 lg:py-14">
        <div className="mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-12">
          {/* Left Hero Copy */}
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-[var(--border-ink)] bg-[var(--accent-yellow)] px-3 py-1 font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[var(--ink-primary)]">
              <Sparkles size={13} />
              <span>
                {isId
                  ? 'DOKUMENTASI & VISUALISASI INTERAKTIF'
                  : 'INTERACTIVE ARCHITECTURE HANDBOOK'}
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold leading-[1.12] tracking-tight text-[var(--ink-primary)]">
              {isId
                ? 'Pahami System Design Secara Visual — Dari Fondasi Hingga Skala Produksi.'
                : 'Master System Design Visually — From Fundamentals to Production Scale.'}
            </h1>

            <div className="space-y-2.5 text-sm sm:text-[15px] leading-relaxed text-[var(--ink-secondary)]">
              <p>
                {isId
                  ? 'System Design adalah seni dan rekayasa merancang bagaimana komponen perangkat lunak — server, database, cache, load balancer, dan message queue — saling terhubung agar sistem tetap cepat, aman, dan tidak tumbang saat jutaan pengguna mengaksesnya bersamaan.'
                  : 'System Design is the engineering discipline of composing servers, databases, caches, load balancers, and message queues so an application stays fast, secure, and reliable as traffic scales to millions of users.'}
              </p>
              <p className="text-[var(--ink-primary)] font-medium">
                {isId
                  ? 'Bayangkan merancang kota modern: Anda tidak cuma membangun satu rumah, tapi mengatur jalan tol (Load Balancer), gudang terdekat (CDN & Cache), jalur pos (Queue), hingga listrik cadangan (Failover) agar kota tetap hidup tanpa macet.'
                  : 'Think of it like designing a modern city: you are not just building one house — you are planning highways (Load Balancers), local warehouses (CDNs & Caches), postal routes (Queues), and backup power (Failover) so the city never gridlocks.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onStartLearning('latency-throughput')}
                className="ink-btn flex items-center gap-2 bg-[var(--accent-green)] px-5 py-2.5 text-sm font-bold text-[var(--accent-green-ink)] cursor-pointer"
              >
                <span>
                  {isId
                    ? 'Mulai Belajar: 01. Fondasi'
                    : 'Start Learning: 01. Foundations'}
                </span>
                <ArrowRight size={16} />
              </button>

              <button
                type="button"
                onClick={() => onNavigateTab('lab')}
                className="ink-btn flex items-center gap-2 bg-[var(--bg-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--ink-primary)] cursor-pointer"
              >
                <FlaskConical size={16} />
                <span>{isId ? 'Coba Simulator Lab' : 'Try Design Lab'}</span>
              </button>
            </div>

            {/* Quick Stats */}
            <div className="flex flex-wrap items-center gap-5 pt-2 font-mono-tech text-xs text-[var(--ink-muted)]">
              <span>
                <strong className="text-[var(--ink-primary)]">{modules.length}</strong>{' '}
                {isId ? 'Modul Terstruktur' : 'Structured Modules'}
              </span>
              <span>·</span>
              <span>
                <strong className="text-[var(--ink-primary)]">{totalLessons}</strong>{' '}
                {isId ? 'Materi Interaktif' : 'Interactive Lessons'}
              </span>
              <span>·</span>
              <span>
                <strong className="text-[var(--ink-primary)]">{completedLessons.size}</strong>{' '}
                {isId ? 'Selesai' : 'Completed'}
              </span>
            </div>
          </div>

          {/* Right: 4-Pillar Method Card */}
          <div className="lg:col-span-5">
            <div className="ink-card bg-[var(--bg-surface)] p-5 space-y-3.5 shadow-[4px_4px_0_var(--border-ink)]">
              <div className="flex items-center justify-between border-b border-[var(--border-soft)] pb-2.5">
                <span className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                  {isId ? 'YANG ADA DI SETIAP MATERI' : 'INSIDE EVERY LESSON'}
                </span>
                <span className="rounded border border-[var(--border-ink)] bg-[var(--accent-lavender)] px-2 py-0.5 font-mono-tech text-[10px] font-bold">
                  4-IN-1 FORMAT
                </span>
              </div>

              {[
                {
                  icon: <Layers size={16} />,
                  bg: 'bg-[var(--accent-peach)]',
                  title: isId ? '1. Diagram Isometrik Hidup' : '1. Animated Isometric Flow',
                  desc: isId
                    ? 'Lihat pergerakan request, response, dan kegagalan secara visual langkah demi langkah.'
                    : 'Watch request, response, and failure packets move across nodes step-by-step.',
                },
                {
                  icon: <BookOpen size={16} />,
                  bg: 'bg-[var(--accent-blue)]',
                  title: isId ? '2. Penjelasan Teknis + Analogi' : '2. Technical + Everyday Analogy',
                  desc: isId
                    ? 'Definisi teknis yang akurat di awal, diikuti analogi "Bayangkan..." yang mudah dicerna.'
                    : 'Precise engineering mechanics first, followed by intuitive everyday analogies.',
                },
                {
                  icon: <Compass size={16} />,
                  bg: 'bg-[var(--accent-yellow)]',
                  title: isId ? '3. Kapan Pakai & Trade-Off' : '3. Usage & Trade-off Matrix',
                  desc: isId
                    ? 'Aturan praktis kapan arsitektur ini wajib dipakai, kapan harus dihindari, dan biayanya.'
                    : 'Clear criteria for when to adopt, when to avoid, and architectural costs.',
                },
                {
                  icon: <Building2 size={16} />,
                  bg: 'bg-[var(--accent-green)]',
                  title: isId ? '4. Studi Kasus Nyata + Kode' : '4. Real-World Case & Code',
                  desc: isId
                    ? 'Bagaimana Shopify, Netflix, Discord, Stripe, dan Google menerapkannya beserta contoh TypeScript/SQL.'
                    : 'How Shopify, Netflix, Discord, Stripe, and Google use it with TypeScript/SQL snippets.',
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="flex items-start gap-3 rounded-lg border border-[var(--border-soft)] bg-[var(--bg-page)] p-3"
                >
                  <div
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-ink)] ${item.bg} text-[#1F1E1A]`}
                  >
                    {item.icon}
                  </div>
                  <div>
                    <div className="font-display text-sm font-bold text-[var(--ink-primary)]">
                      {item.title}
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Body */}
      <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6">
        {/* 3 Core Goals of System Design */}
        <section className="space-y-4">
          <div>
            <div className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
              {isId ? 'MENGAPA INI PENTING?' : 'WHY LEARN SYSTEM DESIGN?'}
            </div>
            <h2 className="mt-1 font-display text-2xl font-bold text-[var(--ink-primary)]">
              {isId
                ? '3 Pilar Utama Sistem Produksi Modern'
                : '3 Core Pillars of Production Systems'}
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="ink-card p-5 space-y-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-ink)] bg-[var(--accent-yellow)] text-[#1F1E1A]">
                <Zap size={18} />
              </div>
              <h3 className="font-display text-base font-bold text-[var(--ink-primary)]">
                {isId ? 'Kecepatan & Skalabilitas' : 'Speed & Scalability'}
              </h3>
              <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                {isId
                  ? 'Menjaga aplikasi tetap responsif di bawah 50 ms saat pengguna melonjak dari ratusan menjadi jutaan lewat Caching, CDN, dan Load Balancing.'
                  : 'Keep responses sub-50ms as traffic grows from hundreds to millions via Caching, CDNs, Stateless Services, and Load Balancing.'}
              </p>
            </div>

            <div className="ink-card p-5 space-y-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-ink)] bg-[var(--accent-green)] text-[#1F1E1A]">
                <ShieldCheck size={18} />
              </div>
              <h3 className="font-display text-base font-bold text-[var(--ink-primary)]">
                {isId ? 'Ketahanan & Keamanan' : 'Reliability & Security'}
              </h3>
              <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                {isId
                  ? 'Mencegah error berantai dan kebocoran data dengan Multi-AZ Failover, Timeouts, Rate Limiting, Circuit Breaker, JWT, dan Enkripsi.'
                  : 'Prevent cascading outages and breaches with Multi-AZ Failover, Timeouts, Rate Limiting, Circuit Breakers, AuthZ, and Encryption.'}
              </p>
            </div>

            <div className="ink-card p-5 space-y-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-ink)] bg-[var(--accent-lavender)] text-[#1F1E1A]">
                <Database size={18} />
              </div>
              <h3 className="font-display text-base font-bold text-[var(--ink-primary)]">
                {isId ? 'Integritas Data & Arsitektur' : 'Data Integrity & Architecture'}
              </h3>
              <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                {isId
                  ? 'Memilih SQL vs NoSQL, Indexing, Sharding, Isolasi Transaksi ACID, Eventual Consistency, hingga Sagas di arsitektur Microservices.'
                  : 'Master SQL vs NoSQL, Indexing, Sharding, ACID Isolation, Eventual Consistency, and Sagas across Microservices.'}
              </p>
            </div>
          </div>
        </section>

        {/* Complete 10-Module Curriculum Summary */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
                {isId ? 'RINGKASAN KURIKULUM LENGKAP' : 'COMPLETE CURRICULUM SUMMARY'}
              </div>
              <h2 className="mt-1 font-display text-2xl font-bold text-[var(--ink-primary)]">
                {isId
                  ? `Apa Saja yang Akan Anda Pelajari (${modules.length} Modul)`
                  : `Everything Covered in This Documentation (${modules.length} Modules)`}
              </h2>
            </div>
            <span className="font-mono-tech text-xs text-[var(--ink-muted)]">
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
                <div key={mod.id} className="ink-card p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <Folder
                        size={17}
                        style={{ color: mod.folderColor, fill: mod.folderColor }}
                      />
                      <span className="font-display text-base font-bold text-[var(--ink-primary)]">
                        {mod.number}. {localizeModuleTitle(mod, lang)}
                      </span>
                    </div>
                    <span className="rounded border border-[var(--border-soft)] bg-[var(--bg-panel)] px-2 py-0.5 font-mono-tech text-[10.5px] text-[var(--ink-muted)]">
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
                          className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-all cursor-pointer ${
                            isDone
                              ? 'border-[var(--border-ink)] bg-[var(--accent-green)] text-[var(--accent-green-ink)]'
                              : 'border-[var(--border-soft)] bg-[var(--bg-page)] text-[var(--ink-secondary)] hover:border-[var(--border-ink)] hover:text-[var(--ink-primary)]'
                          }`}
                        >
                          {lesson.title}
                        </button>
                      );
                    })}
                  </div>

                  {mod.subGroups?.map((sg) => (
                    <div
                      key={sg.id}
                      className="rounded-lg border border-[var(--border-soft)] bg-[var(--bg-page)] p-2.5 space-y-2"
                    >
                      <div className="flex items-center gap-1.5 font-mono-tech text-[11px] font-bold text-[var(--ink-primary)]">
                        <Folder
                          size={13}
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
                              className={`rounded-md border px-2 py-0.5 text-[11px] font-medium transition-all cursor-pointer ${
                                isDone
                                  ? 'border-[var(--border-ink)] bg-[var(--accent-green)] text-[var(--accent-green-ink)]'
                                  : 'border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-ink)] hover:text-[var(--ink-primary)]'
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
            className="ink-card p-5 text-left hover:shadow-[3px_3px_0_var(--border-ink)] transition-shadow cursor-pointer"
          >
            <div className="flex items-center gap-2 font-mono-tech text-xs font-bold uppercase text-[var(--ink-muted)]">
              <Cpu size={15} />
              <span>{isId ? 'MODE LATIHAN' : 'PRACTICE MODE'}</span>
            </div>
            <div className="mt-1.5 font-display text-base font-bold text-[var(--ink-primary)]">
              {isId ? 'Uji Intuisi Arsitektur' : 'Architecture Decision Scenarios'}
            </div>
            <p className="mt-1 text-xs text-[var(--ink-secondary)]">
              {isId
                ? 'Jawab studi kasus nyata dan lihat mengapa satu pola lebih tepat dibanding yang lain.'
                : 'Test your instincts on real trade-offs, bottlenecks, and failure scenarios.'}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('lab')}
            className="ink-card p-5 text-left hover:shadow-[3px_3px_0_var(--border-ink)] transition-shadow cursor-pointer"
          >
            <div className="flex items-center gap-2 font-mono-tech text-xs font-bold uppercase text-[var(--ink-muted)]">
              <FlaskConical size={15} />
              <span>{isId ? 'SIMULATOR INTERAKTIF' : 'INTERACTIVE SANDBOX'}</span>
            </div>
            <div className="mt-1.5 font-display text-base font-bold text-[var(--ink-primary)]">
              {isId ? 'Design Lab: Simulator RPS' : 'Design Lab: Capacity Simulator'}
            </div>
            <p className="mt-1 text-xs text-[var(--ink-secondary)]">
              {isId
                ? 'Naikkan trafik hingga 65.000 req/s dan lihat efek Redis, Replicas, dan Queue secara langsung.'
                : 'Crank traffic up to 65,000 req/s and watch how Redis, Replicas, and Queues absorb load.'}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('cheatsheets')}
            className="ink-card p-5 text-left hover:shadow-[3px_3px_0_var(--border-ink)] transition-shadow cursor-pointer"
          >
            <div className="flex items-center gap-2 font-mono-tech text-xs font-bold uppercase text-[var(--ink-muted)]">
              <FileText size={15} />
              <span>{isId ? 'REFERENSI CEPAT' : 'QUICK REFERENCE'}</span>
            </div>
            <div className="mt-1.5 font-display text-base font-bold text-[var(--ink-primary)]">
              {isId ? 'Cheatsheet & Angka Latensi' : 'Latency & DB Cheatsheets'}
            </div>
            <p className="mt-1 text-xs text-[var(--ink-secondary)]">
              {isId
                ? 'Contekan angka latensi, aturan estimasi kapasitas, dan matriks pemilihan database.'
                : 'Keep latency numbers, capacity estimation rules, and DB matrices at your fingertips.'}
            </p>
          </button>
        </section>
      </div>
    </div>
  );
};
