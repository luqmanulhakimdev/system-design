import type { CourseModule, Lesson } from '../types/curriculum';
import type { Language } from './ui';

export const MODULE_TITLES_ID: Record<string, string> = {
  foundations: 'Fondasi',
  scaling: 'Skalabilitas & Caching',
  'data-storage': 'Data & Penyimpanan',
  communication: 'Komunikasi',
  reliability: 'Reliabilitas',
  architecture: 'Arsitektur',
  security: 'Keamanan & Auth',
  observability: 'Observabilitas',
  shipping: 'Deployment',
  'whole-systems': 'Sistem Utuh',
};

interface LessonTranslation {
  title: string;
  subtitle: string;
  learningObjectives?: string[];
  explanation?: string;
  whenToUse?: string[];
  whenToAvoid?: string[];
  problem?: string;
  solution?: string;
  outcome?: string;
  steps?: Record<string, { title: string; description: string; keyIdea: string }>;
}

export const LESSON_TRANSLATIONS_ID: Record<string, LessonTranslation> = {
  'monolith-vs-microservices': {
    title: 'Monolith vs Microservices',
    subtitle: 'Satu codebase atau banyak service? Apa keuntungannya, biayanya, dan cara bermigrasi dengan aman.',
    learningObjectives: [
      'Keunggulan monolith — dan di mana mulai terasa sakit',
      'Memecah service berdasarkan kapabilitas bisnis',
      'Biaya tersembunyi: jaringan di tengah-tengah',
      'Query lintas service: local read copies',
      'Contract test & bahaya distributed monolith',
      'Migrasi aman dengan pola Strangler Fig',
    ],
    explanation:
      'Monolith mengemas seluruh kapabilitas bisnis (users, catalog, orders, payments) dalam satu unit deploy dengan satu database bersama. Microservices memecah sistem menjadi service kecil yang bisa dideploy independen sesuai domain bisnis, masing-masing memiliki database privat dan berkomunikasi lewat jaringan (HTTP/gRPC) atau event bus (Kafka).',
    whenToUse: [
      'Pilih Monolith / Modular Monolith saat tim masih kecil-menengah (< 25 engineer), kebutuhan produk masih berubah cepat, dan butuh debugging lokal serta transaksi ACID yang sederhana.',
      'Pilih Microservices saat banyak tim saling menghambat jadwal deploy, ada workload dengan kebutuhan skala/hardware sangat berbeda, atau butuh isolasi fault/compliance (PCI-DSS).',
    ],
    whenToAvoid: [
      'Hindari Microservices untuk MVP awal atau tim kecil — biaya operasional (CI/CD, service discovery, distributed tracing, eventual consistency) akan memperlambat rilis fitur.',
      'Jangan memecah service jika tabel database masih dipakai bersama atau tetap harus deploy berbarengan (Distributed Monolith).',
    ],
    problem:
      'Monolith Ruby on Rails milik Shopify tumbuh hingga jutaan baris kode. Rewrite total ke microservices akan menghentikan pengembangan fitur bertahun-tahun, namun coupling yang tidak terkendali berisiko menimbulkan bug lintas domain.',
    solution:
      'Shopify memperkuat Modular Monolith (membatasi batas modul dengan Packwerk) sambil mengekstrak hanya workload berskala ekstrem (seperti Checkout dan Storefront Renderer) menggunakan proxy routing Strangler Fig.',
    outcome:
      'Tim tetap menikmati development lokal yang cepat dan transaksi DB tunggal, sekaligus mengisolasi lonjakan trafik saat Black Friday hingga 99,99% uptime.',
    steps: {
      'mvm-1': {
        title: 'Satu aplikasi, satu deploy',
        description:
          'Toko Anda adalah monolith: satu codebase berisi semua fitur — akun, katalog, pesanan, pembayaran — dideploy sebagai satu unit di belakang load balancer dan berbagi satu database. Untuk tim kecil ini sangat ideal: panggilan antar fitur hanyalah pemanggilan fungsi biasa.',
        keyIdea: 'Banyak perusahaan besar berjalan di atas monolith selama bertahun-tahun. Arsitektur ini sangat baik — sampai batas skalanya tiba.',
      },
      'mvm-2': {
        title: 'Deploy terikat & blast radius',
        description:
          'Saat tim mencapai 60 engineer, semua orang merge ke repo yang sama. Memory leak di modul resize gambar menjatuhkan proses checkout. Perbaikan typo CSS harus antre di belakang test suite 40 menit.',
        keyIdea: 'Rasa sakit monolith jarang berasal dari performa teknis — melainkan coupling antar tim dan luasnya dampak error (blast radius).',
      },
      'mvm-3': {
        title: 'Pecah berdasarkan kapabilitas bisnis',
        description:
          'Alih-alih memecah berdasarkan layer teknis (UI, API, DB), pecahlah mengikuti batas domain bisnis: Catalog, Orders, dan Payments. Tiap tim memiliki service dan jadwal deploy sendiri.',
        keyIdea: 'Manfaatkan Conway’s Law secara sadar: selaraskan batas service dengan tim produk yang otonom.',
      },
      'mvm-4': {
        title: 'Database per service',
        description:
          'Jika 3 service berbagi satu database, migrasi skema di Catalog bisa merusak Orders. Berikan tiap service penyimpanan data privatnya sendiri. Service lain wajib memanggil API atau subscribe event-nya.',
        keyIdea: 'Database privat menegakkan decoupling sejati: Anda bisa mengganti Postgres ke DynamoDB di Payments tanpa diketahui service lain.',
      },
      'mvm-5': {
        title: 'Kini ada jaringan di tengah',
        description:
          'Pemanggilan fungsi di memori memakan ~10 nanodetik dan tidak pernah packet loss. Panggilan HTTP/gRPC lintas service memakan 2–20 ms, bisa timeout, dan membutuhkan retry, timeout budget, serta distributed tracing.',
        keyIdea: 'Microservices menukar kesederhanaan proses tunggal dengan kompleksitas jaringan. Setiap hop bisa gagal sebagian.',
      },
      'mvm-6': {
        title: 'Waspadai distributed monolith',
        description:
          'Jika Service A tidak bisa deploy tanpa Service B, dan tiap request berantai secara sinkron melewati 5 service, Anda mewarisi semua kerumitan monolith ditambah latensi jaringan.',
        keyIdea: 'Distributed monolith adalah skenario terburuk dari kedua dunia: deploy tetap terikat, tapi rentan gagal jaringan.',
      },
      'mvm-7': {
        title: 'Bagaimana cara JOIN lintas service?',
        description:
          'Dashboard admin butuh "Order ID + Nama Pelanggan + Judul Produk". Di monolith cukup satu SQL JOIN. Di microservices, datanya tersebar di tiga database milik tiga tim berbeda.',
        keyIdea: 'Query lintas service tidak bisa memakai SQL JOIN. Memanggil 3 API per baris akan memicu bencana N+1 RPC.',
      },
      'mvm-8': {
        title: 'Event-driven local read copies',
        description:
          'Publikasikan domain event (mis. ProductUpdated) ke message broker seperti Kafka. Orders Service melakukan subscribe dan menyimpan salinan baca lokal yang ringkas sehingga query kembali cepat.',
        keyIdea: 'Tukarkan konsistensi real-time ketat dengan eventual consistency dan nol runtime coupling.',
      },
      'mvm-9': {
        title: 'Pengujian skema & kontrak',
        description:
          'Saat tim deploy independen, perubahan nama field (`price` -> `unit_price`) bisa merusak consumer di produksi. Gunakan skema berversi (Protobuf / OpenAPI) dan contract test di CI.',
        keyIdea: 'Skema yang backward-compatible (hanya menambah field, jangan mengubah di tempat) memungkinkan service deploy dalam urutan apa pun.',
      },
      'mvm-10': {
        title: 'Kapan memilih yang mana?',
        description:
          'Mulailah dengan Modular Monolith: batas modul internal yang rapi di dalam satu unit deploy. Ekstrak menjadi microservice hanya saat Anda benar-benar menemui bottleneck skala atau otonomi tim.',
        keyIdea: 'Microservices prematur memperlambat tim kecil. Batas modul yang jelas di dalam monolith memberi jalan keluar yang mudah di masa depan.',
      },
      'mvm-11': {
        title: 'Migrasi Strangler Fig',
        description:
          'Jangan pernah melakukan rewrite total sekaligus. Pasang routing proxy di depan monolith, bangun satu service baru (mis. Payments), lalu alihkan trafik `/payments` dari 1% -> 10% -> 100% secara bertahap.',
        keyIdea: 'Strangler Fig memungkinkan Anda merilis nilai setiap minggu dengan rollback instan jika service baru bermasalah.',
      },
      'mvm-12': {
        title: 'Arsitektur adalah sebuah spektrum',
        description:
          'Monolith unggul dalam kesederhanaan dan debugging lokal. Microservices unggul dalam otonomi tim dan isolasi skala besar. Gunakan pola Strangler Fig untuk berevolusi hanya saat dibutuhkan.',
        keyIdea: 'System design yang baik bukan memilih diagram paling tren — melainkan menyesuaikan kompleksitas arsitektur dengan tim dan skala Anda.',
      },
    },
  },
  'client-server-dns': {
    title: 'Client-Server & Resolusi DNS',
    subtitle: 'Bagaimana browser menemukan server Anda di seluruh dunia dalam waktu kurang dari 50 milidetik.',
  },
  'cap-theorem': {
    title: 'Teorema CAP & Konsistensi',
    subtitle: 'Mengapa database terdistribusi harus memilih antara Consistency dan Availability saat terjadi partisi jaringan.',
  },
  scalability: {
    title: 'Skalabilitas: Vertikal vs Horizontal',
    subtitle: 'Bertumbuh dari 100 hingga 10 juta pengguna: kapan upgrade mesin vs menambah jumlah mesin.',
  },
  'load-balancing': {
    title: 'Load Balancing & Health Check',
    subtitle: 'Membagi trafik ke banyak server tanpa menciptakan hotspot atau mengarahkan ke server yang mati.',
  },
  'caching-cdn': {
    title: 'Strategi Caching & Cache Stampede',
    subtitle: 'Melayani pembacaan data panas dalam sub-milidetik dan melindungi database dari thundering herd.',
  },
  cdn: {
    title: 'CDN (Content Delivery Network)',
    subtitle: 'Menyajikan gambar, video, dan aset statis dari ratusan Edge PoP terdekat dengan pengguna.',
  },
  'database-sharding': {
    title: 'Database Sharding',
    subtitle: 'Partisi horizontal ketika satu server database mencapai batas CPU, RAM, atau disk.',
  },
  'sql-vs-nosql': {
    title: 'Pemilihan SQL vs NoSQL',
    subtitle: 'Memilih antara jaminan transaksi ACID relasional atau skalabilitas tulis horizontal NoSQL.',
  },
  'read-replicas': {
    title: 'Read Replicas & Replication Lag',
    subtitle: 'Menskalakan database yang padat pembacaan (read-heavy) sambil menangani jeda replikasi asinkron.',
  },
  'database-indexing': {
    title: 'Database Indexing',
    subtitle: 'Mengubah full table scan 4 detik menjadi lookup B-Tree 2 milidetik tanpa merusak kecepatan tulis.',
  },
  'data-partitioning': {
    title: 'Data Partitioning',
    subtitle: 'Memecah tabel raksasa menjadi bagian terkelola (horizontal, vertikal, fungsional) untuk query pruning.',
  },
  'eventual-consistency': {
    title: 'Eventual Consistency',
    subtitle: 'Bagaimana replika terdistribusi mencapai kesepakatan tanpa global lock memakai Gossip dan CRDT.',
  },
  'message-queues': {
    title: 'Message Queue & Pub/Sub',
    subtitle: 'Memisahkan producer dari consumer serta meredam lonjakan trafik secara asinkron.',
  },
  websocket: {
    title: 'WebSocket & Real-Time Push',
    subtitle: 'Koneksi persisten dua arah untuk live chat, kursor kolaboratif, dan data real-time.',
  },
  'rate-limiting': {
    title: 'Algoritma Rate Limiting',
    subtitle: 'Melindungi API dari penyalahgunaan, bot, dan noisy neighbor dengan Token Bucket & Sliding Window.',
  },
  'circuit-breaker': {
    title: 'Circuit Breaker & Retries',
    subtitle: 'Menghentikan kegagalan berantai (cascading failure) saat dependensi downstream melambat atau mati.',
  },
  'fault-tolerance': {
    title: 'Fault Tolerance & Failover',
    subtitle: 'Merancang sistem yang tetap berjalan meski server, rak, atau satu Availability Zone tumbang.',
  },
  'consistent-hashing': {
    title: 'Consistent Hashing',
    subtitle: 'Meminimalkan perpindahan key cache dan shard saat node bertambah atau berkurang di cluster.',
  },
  'service-discovery': {
    title: 'Service Discovery',
    subtitle: 'Cara microservices saling menemukan alamat IP dinamis di lingkungan container yang dinamis.',
  },
  'api-gateway-jwt': {
    title: 'API Gateway & Auth JWT',
    subtitle: 'Memusatkan autentikasi, terminasi TLS, dan routing di pintu gerbang sistem.',
  },
  'monitoring-observability': {
    title: 'Monitoring & Observability',
    subtitle: 'Memahami apa yang rusak dan mengapa menggunakan Metrics, Structured Logs, dan Distributed Tracing.',
  },
  'blue-green-canary': {
    title: 'Blue-Green & Canary Deploys',
    subtitle: 'Merilis kode ke produksi tanpa downtime dan dengan rollback instan.',
  },
  'url-shortener': {
    title: 'Merancang URL Shortener',
    subtitle: 'Arsitektur end-to-end untuk 100 juta redirect harian dengan Base62 dan caching Redis.',
  },
};

export function localizeModuleTitle(mod: CourseModule, lang: Language): string {
  if (lang === 'en') return mod.title;
  return MODULE_TITLES_ID[mod.id] ?? mod.title;
}

export function localizeLesson(lesson: Lesson, lang: Language): Lesson {
  if (lang === 'en') return lesson;
  const tr = LESSON_TRANSLATIONS_ID[lesson.id];
  if (!tr) return lesson;

  return {
    ...lesson,
    title: tr.title ?? lesson.title,
    subtitle: tr.subtitle ?? lesson.subtitle,
    learningObjectives: tr.learningObjectives ?? lesson.learningObjectives,
    steps: lesson.steps.map((step) => {
      const sTr = tr.steps?.[step.id];
      if (!sTr) return step;
      return {
        ...step,
        title: sTr.title,
        description: sTr.description,
        keyIdea: sTr.keyIdea,
      };
    }),
    documentation: {
      ...lesson.documentation,
      explanation: tr.explanation ?? lesson.documentation.explanation,
      whenToUse: tr.whenToUse ?? lesson.documentation.whenToUse,
      whenToAvoid: tr.whenToAvoid ?? lesson.documentation.whenToAvoid,
      realWorldCase: {
        ...lesson.documentation.realWorldCase,
        problem: tr.problem ?? lesson.documentation.realWorldCase.problem,
        solution: tr.solution ?? lesson.documentation.realWorldCase.solution,
        outcome: tr.outcome ?? lesson.documentation.realWorldCase.outcome,
      },
    },
  };
}
