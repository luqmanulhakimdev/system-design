import React, { useState } from 'react';
import { CheckCircle2, HelpCircle, RotateCcw, XCircle } from 'lucide-react';
import type { Language } from '../i18n/ui';
import { UI_TEXT } from '../i18n/ui';

interface PracticeViewProps {
  lang: Language;
}

interface PracticeQuestion {
  id: string;
  topic: Record<Language, string>;
  scenario: Record<Language, string>;
  options: Record<Language, string[]>;
  correctIndex: number;
  explanation: Record<Language, string>;
  realWorldRef: Record<Language, string>;
}

const QUESTIONS: PracticeQuestion[] = [
  {
    id: 'q1',
    topic: { en: '06. Distributed Architecture', id: '06. Arsitektur Terdistribusi' },
    scenario: {
      en: 'Your 12-engineer startup is launching an e-commerce MVP in 6 weeks. Which architecture gives the fastest iteration speed with minimal operational tax?',
      id: 'Startup Anda dengan 12 engineer akan merilis MVP e-commerce dalam 6 minggu. Arsitektur mana yang memberi kecepatan rilis tertinggi dengan beban operasional paling ringan?',
    },
    options: {
      en: [
        '12 microservices with Kafka, Istio, and separate Postgres DBs',
        'A Modular Monolith with clear internal domain boundaries and one database',
        'Serverless Lambda per endpoint with DynamoDB Streams from day 1',
      ],
      id: [
        '12 microservices dengan Kafka, Istio, dan database Postgres terpisah',
        'Modular Monolith dengan batas modul internal yang rapi dan 1 database',
        'Serverless Lambda per endpoint dengan DynamoDB Streams sejak hari ke-1',
      ],
    },
    correctIndex: 1,
    explanation: {
      en: 'Small teams move fastest with a Modular Monolith: zero network serialization overhead, single CI/CD pipeline, and ACID SQL transactions — while keeping clean module boundaries for future extraction.',
      id: 'Tim kecil bergerak paling cepat dengan Modular Monolith: bebas biaya serialisasi jaringan, satu pipeline CI/CD, dan transaksi SQL ACID — sambil menjaga batas modul tetap bersih untuk dipecah di masa depan.',
    },
    realWorldRef: {
      en: 'Shopify ran a modular Rails monolith for years before extracting specific high-scale hotspots.',
      id: 'Shopify berjalan di atas modular monolith selama bertahun-tahun sebelum mengekstrak hotspot berskala ekstrem.',
    },
  },
  {
    id: 'q2',
    topic: { en: '02. Scalability & Edge Caching', id: '02. Skalabilitas & Edge Caching' },
    scenario: {
      en: 'A viral celebrity profile key expires in Redis at noon, and 8,000 concurrent requests miss the cache simultaneously, slamming Postgres. What pattern prevents this?',
      id: 'Cache profil artis viral di Redis kedaluwarsa tepat jam 12 siang, dan 8.000 request serentak mengalami cache miss lalu menghantam Postgres bersamaan. Pola apa yang mencegah ini?',
    },
    options: {
      en: [
        'Increase Postgres max_connections to 10,000',
        'Single-flight request coalescing + jittered cache TTLs',
        'Switch from Redis to Memcached',
      ],
      id: [
        'Naikkan max_connections Postgres menjadi 10.000',
        'Single-flight request coalescing + TTL cache acak (jitter)',
        'Pindah dari Redis ke Memcached',
      ],
    },
    correctIndex: 1,
    explanation: {
      en: 'Single-flight coalescing ensures only ONE in-flight request queries the database per missing key while the other 7,999 await that same promise.',
      id: 'Single-flight coalescing memastikan hanya SATU request yang boleh bertanya ke database per key yang kosong, sementara 7.999 lainnya menunggu hasil yang sama.',
    },
    realWorldRef: {
      en: 'Discord uses Rust-based request coalescing in front of ScyllaDB for massive server spikes.',
      id: 'Discord memakai request coalescing berbasis Rust di depan ScyllaDB untuk menahan lonjakan trafik server besar.',
    },
  },
  {
    id: 'q3',
    topic: { en: '05. Resilience & Fault Tolerance', id: '05. Reliabilitas & Ketahanan' },
    scenario: {
      en: 'Your Checkout service calls a third-party Tax API that starts hanging for 10 seconds per request. Threads are piling up. What should you apply?',
      id: 'Layanan Checkout Anda memanggil API Pajak pihak ketiga yang mulai macet 10 detik per request. Thread server menumpuk. Apa yang harus diterapkan?',
    },
    options: {
      en: [
        'Tight timeout + Circuit Breaker with a fallback/cached tax estimate',
        'Infinite retries with 0ms delay until it succeeds',
        'Remove health checks from the Load Balancer',
      ],
      id: [
        'Timeout ketat + Circuit Breaker dengan estimasi pajak cadangan (fallback)',
        'Retry tanpa batas dengan jeda 0ms sampai berhasil',
        'Hapus health check dari Load Balancer',
      ],
    },
    correctIndex: 0,
    explanation: {
      en: 'A Circuit Breaker trips OPEN when failures spike, failing fast in <1ms to protect thread pools instead of letting a slow dependency cascade.',
      id: 'Circuit Breaker memutus aliran (OPEN) saat error melonjak sehingga gagal cepat dalam <1ms dan melindungi thread pool agar tidak ikut macet.',
    },
    realWorldRef: {
      en: 'Netflix Hystrix / Resilience4j isolates every downstream call with timeouts and circuit breakers.',
      id: 'Netflix mengisolasi setiap panggilan ke layanan luar dengan timeout dan circuit breaker.',
    },
  },
  {
    id: 'q4',
    topic: { en: '10. End-to-End Case Studies', id: '10. Studi Kasus Sistem Utuh' },
    scenario: {
      en: 'In a URL Shortener, you want accurate real-time click analytics per short link. Which HTTP redirect status code should you return?',
      id: 'Pada sistem URL Shortener, Anda ingin mencatat analitik klik yang akurat untuk setiap link pendek. Kode status HTTP redirect mana yang sebaiknya digunakan?',
    },
    options: {
      en: [
        '301 Moved Permanently',
        '302 Found (Temporary Redirect)',
        '204 No Content',
      ],
      id: [
        '301 Moved Permanently',
        '302 Found (Redirect Sementara)',
        '204 No Content',
      ],
    },
    correctIndex: 1,
    explanation: {
      en: '301 is cached aggressively by browsers, so subsequent clicks bypass your server completely. 302 forces the browser to hit your redirect edge so click events can be logged.',
      id: '301 disimpan agresif oleh cache browser sehingga klik berikutnya tidak melewati server Anda. 302 membuat browser selalu menghubungi server sehingga tiap klik bisa dicatat.',
    },
    realWorldRef: {
      en: 'Bitly uses 302/301 selectively depending on whether click-stream analytics are enabled.',
      id: 'Bitly memakai 302 atau 301 secara selektif tergantung apakah analitik klik diaktifkan.',
    },
  },
];

export const PracticeView: React.FC<PracticeViewProps> = ({ lang }) => {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const t = UI_TEXT[lang].practice;

  const answeredCount = Object.keys(answers).length;
  const correctCount = QUESTIONS.filter((q) => answers[q.id] === q.correctIndex).length;

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-soft)] pb-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[var(--ink-primary)]">
            {t.title}
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-secondary)]">{t.subtitle}</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-[var(--radius-input)] border border-[var(--color-accent)] bg-[var(--color-accent-wash)] px-3.5 py-2 text-center">
            <div className="font-display text-xs font-medium text-[var(--color-accent)]">
              {t.score.toLowerCase()}
            </div>
            <div className="font-mono-tech text-lg font-medium text-[var(--color-accent)] num">
              {correctCount} / {QUESTIONS.length}
            </div>
          </div>

          {answeredCount > 0 && (
            <button
              type="button"
              onClick={() => setAnswers({})}
              className="ink-btn flex items-center gap-1.5 px-3 py-2 font-display text-xs font-semibold cursor-pointer"
            >
              <RotateCcw size={13} />
              <span>{t.reset}</span>
            </button>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {QUESTIONS.map((q, idx) => {
          const picked = answers[q.id];
          const isAnswered = picked !== undefined;
          const isCorrect = picked === q.correctIndex;

          return (
            <div key={q.id} className="ink-card cut-panel p-5 space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="font-display text-xs font-medium text-[var(--color-accent)]">
                  {q.topic[lang]}
                </span>
                <span className="font-mono-tech text-xs text-[var(--ink-muted)] num">
                  {t.scenario} #{idx + 1}
                </span>
              </div>

              <h2 className="font-display text-base font-semibold leading-snug text-[var(--ink-primary)]">
                {q.scenario[lang]}
              </h2>

              <div className="space-y-2">
                {q.options[lang].map((opt, oIdx) => {
                  const isThisPicked = picked === oIdx;
                  const isThisCorrect = oIdx === q.correctIndex;

                  let style =
                    'border-[var(--border-soft)] bg-[var(--bg-panel)] hover:border-[var(--border-ink)]';
                  if (isAnswered) {
                    if (isThisCorrect) {
                      style =
                        'border-[var(--status-ok)] bg-[var(--color-accent-wash)] text-[var(--ink-primary)] font-semibold';
                    } else if (isThisPicked) {
                      style =
                        'border-[var(--status-err)] bg-[var(--bg-panel)] text-[var(--status-err)]';
                    } else {
                      style = 'border-[var(--border-soft)] bg-[var(--bg-panel)] opacity-60';
                    }
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                      className={`flex w-full items-center justify-between gap-3 rounded-[var(--radius-input)] border px-3.5 py-2.5 text-left text-xs sm:text-sm transition-colors cursor-pointer disabled:cursor-default ${style}`}
                    >
                      <span>{opt}</span>
                      {isAnswered && isThisCorrect && (
                        <CheckCircle2 size={16} className="shrink-0 text-[var(--status-ok)]" />
                      )}
                      {isAnswered && isThisPicked && !isThisCorrect && (
                        <XCircle size={16} className="shrink-0 text-[var(--status-err)]" />
                      )}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div className="border-t border-[var(--border-soft)] pt-3 text-xs leading-relaxed text-[var(--ink-primary)]">
                  <div
                    className={`flex items-center gap-1.5 font-display text-xs font-semibold ${
                      isCorrect ? 'text-[var(--status-ok)]' : 'text-[var(--color-accent)]'
                    }`}
                  >
                    <HelpCircle size={13} />
                    <span>{isCorrect ? t.spotOn : t.whyMatters}</span>
                  </div>
                  <p className="mt-1 text-[var(--ink-secondary)]">{q.explanation[lang]}</p>
                  <p className="mt-1.5 font-mono-tech text-xs text-[var(--ink-muted)]">
                    {t.realWorld}: {q.realWorldRef[lang]}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
