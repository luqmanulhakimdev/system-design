import type { LessonTranslation } from './types';

export const LESSONS_ID_PART2_MORE: Record<string, LessonTranslation> = {
  'rest-rpc-graphql': {
    title: 'REST, RPC & GraphQL',
    subtitle: 'Memilih gaya API yang tepat: REST standar web, gRPC internal super cepat, atau query fleksibel GraphQL.',
    learningObjectives: [
      'Resource REST & caching HTTP',
      'gRPC dengan Protobuf untuk komunikasi antar-service',
      'GraphQL untuk mengatasi over-fetching & under-fetching',
    ],
    explanation:
      'REST, gRPC, dan GraphQL adalah tiga cara utama aplikasi saling berkomunikasi lewat API. REST memakai standar HTTP biasa dan mudah di-cache; GraphQL memungkinkan pengirim meminta data tertentu saja sesuai kebutuhan dalam satu panggilan; sedangkan gRPC memakai format biner super ringkas agar komunikasi internal antar-layanan berjalan sangat cepat.\n\nBayangkan memesan makanan di restoran: REST seperti memesan paket menu yang sudah ditentukan. GraphQL seperti prasmanan di mana Anda mengambil persis lauk yang Anda mau dalam satu piring. gRPC seperti kode singkat antar-koki di dapur agar pesanan cepat selesai.',
    coreMechanics: [
      'REST: Memakai kata kerja HTTP (`GET`, `POST`, `PUT`, `DELETE`) dan URL sumber daya (`/users/42`).',
      'gRPC: Memakai format biner Protocol Buffers di atas HTTP/2 — ukuran pesan jauh lebih kecil.',
      'GraphQL: Satu endpoint `/graphql` tempat client meminta persis field JSON yang dibutuhkan.',
    ],
    whenToUse: [
      'Gunakan REST untuk API publik, webhook, dan endpoint yang butuh cache CDN.',
      'Gunakan gRPC untuk komunikasi internal antar-microservice.',
      'Gunakan GraphQL saat layar mobile/web butuh data gabungan dari banyak entitas sekaligus.',
    ],
    whenToAvoid: [
      'Hindari GraphQL tanpa batas kedalaman query — query bersarang terlalu dalam bisa membebani database.',
    ],
    tradeoffs: [
      {
        aspect: 'Kemudahan vs Efisiensi',
        pros: 'gRPC menghemat CPU & bandwidth; GraphQL memangkas jumlah request dari HP.',
        cons: 'REST paling mudah di-debug langsung lewat browser atau `curl`.',
      },
    ],
    problem:
      'Aplikasi mobile di jaringan 3G lambat harus melakukan 6 kali panggilan REST terpisah hanya untuk membuka halaman beranda.',
    solution:
      'Mereka memasang lapisan GraphQL / BFF di pintu depan agar mobile cukup 1 panggilan, sementara service di belakang berkomunikasi lewat gRPC.',
    outcome:
      'Halaman mobile terbuka jauh lebih cepat dengan kontrak API internal yang ketat.',
    steps: {
      'rrg-1': {
        shortLabel: '3 Gaya API',
        title: 'Protokol API yang tepat di tiap batas sistem',
        description:
          'Aplikasi web/mobile menyukai REST atau GraphQL. Di balik layar, microservice saling berbicara memakai gRPC (Protobuf biner) yang jauh lebih ringan.',
        keyIdea: 'Gunakan REST/GraphQL di pintu luar untuk client, dan gRPC untuk komunikasi cepat di dalam sistem.',
      },
    },
  },
  'message-queues': {
    title: 'Message Queues',
    subtitle: 'Memisahkan pengirim tugas dari pekerja di belakang layar serta meredam lonjakan trafik.',
    learningObjectives: [
      'Point-to-point queue vs Pub/Sub',
      'Load leveling dan backpressure',
      'At-least-once delivery & idempotensi',
    ],
    explanation:
      'Message queue (antrian pesan) adalah mekanisme komunikasi asinkron antar-aplikasi, proses, atau layanan dengan menyimpan pesan sementara di dalam antrean hingga penerima siap memprosesnya. Pengirim dan penerima tidak perlu aktif atau merespons secara bersamaan.\n\nBayangkan memesan foto di studio yang ramai: daripada menunggu 15 menit di kasir, kasir mencatat pesanan Anda ke papan antrean lalu langsung memberi struk dalam 10 detik. Tukang cetak di belakang memproses antrean satu per satu dengan kecepatan stabil tanpa membuat kasir macet.',
    coreMechanics: [
      'Point-to-Point Queue (SQS, RabbitMQ): Tiap pesan diproses oleh tepat satu worker.',
      'Dead-Letter Queue (DLQ): Pesan rusak yang gagal berkali-kali dipisah ke antrean khusus agar tidak menyumbat antrean utama.',
      'Idempotency: Worker wajib aman jika menerima pesan yang sama lebih dari sekali.',
    ],
    whenToUse: [
      'Gunakan queue untuk pekerjaan lambat di latar belakang: kirim email, buat PDF, olah video, dan kirim webhook.',
    ],
    whenToAvoid: [
      'Hindari queue jika pengguna butuh jawaban instan saat itu juga (misalnya validasi password login).',
    ],
    tradeoffs: [
      {
        aspect: 'Pengiriman At-Least-Once',
        pros: 'Menjamin tidak ada pekerjaan yang hilang meski worker mati di tengah jalan.',
        cons: 'Kode worker wajib idempoten karena pengiriman ganda bisa terjadi.',
      },
    ],
    problem:
      'Server webhook milik merchant sering lambat atau mati. Jika dipanggil langsung saat checkout, proses bayar ikut macet.',
    solution:
      'Stripe memasukkan event webhook ke dalam antrean tahan banting lengkap dengan retry eksponensial dan Dead-Letter Queue.',
    outcome:
      'Proses checkout tetap selesai dalam hitungan milidetik meski ribuan server merchant sedang bermasalah.',
    steps: {
      'mq-1': {
        shortLabel: 'Redam Lonjakan',
        title: 'Antrean asinkron untuk meratakan beban',
        description:
          'Alih-alih menunggu proses berat selama 8 detik, API menaruh tugas ke antrean (SQS/Kafka) dan langsung membalas `202 Accepted` dalam 15 ms.',
        keyIdea: 'Message queue mampu menyerap lonjakan trafik 10x tanpa menjatuhkan database.',
      },
    },
  },
  'pubsub-events': {
    title: 'Pub/Sub & Events',
    subtitle: 'Menyiarkan kejadian penting ke banyak layanan sekaligus tanpa saling bergantung.',
    learningObjectives: [
      'Queue (1 penerima) vs Pub/Sub (banyak penerima independen)',
      'Decoupling berbasis event antar domain',
      'Event log yang bisa diputar ulang (Kafka)',
    ],
    explanation:
      'Publish/Subscribe (Pub/Sub) adalah pola komunikasi di mana pengirim menerbitkan pesan atau kejadian ke sebuah topik, lalu banyak layanan penerima yang berlangganan topik tersebut dapat menerima dan memproses salinan pesannya secara bersamaan tanpa saling bergantung.\n\nBayangkan Pub/Sub seperti channel YouTube: kreator cukup mengunggah 1 video (misalnya Pesanan Dibayar), lalu semua subscriber (Layanan Email, Analitik, Gudang) otomatis mendapat notifikasi dan memprosesnya masing-masing tanpa mengubah kode pengirim.',
    coreMechanics: [
      'Publisher: Mengirim fakta kejadian (`OrderPaid`) tanpa peduli siapa saja yang mendengarkan.',
      'Topic / Event Stream: Menyiarkan salinan event ke tiap grup subscriber secara independen.',
      'Event Replay (Kafka): Consumer bisa memutar ulang histori event jika ada perbaikan bug.',
    ],
    whenToUse: [
      'Gunakan Pub/Sub saat satu aksi bisnis memicu banyak reaksi di berbagai tim/layanan berbeda.',
    ],
    whenToAvoid: [
      'Hindari Pub/Sub jika Anda membutuhkan nilai balikan langsung dari satu worker tertentu.',
    ],
    tradeoffs: [
      {
        aspect: 'Kemudahan Ekstensi vs Pelacakan',
        pros: 'Menambah fitur baru tidak perlu mengubah service pengirim.',
        cons: 'Melacak alur event asinkron wajib memakai `trace_id` terdistribusi.',
      },
    ],
    problem:
      'Integrasi langsung antar tim pencarian, feed, analitik, dan notifikasi menciptakan jaringan kabel ruwet N×N yang rapuh.',
    solution:
      'LinkedIn membangun Apache Kafka sebagai log Pub/Sub terpusat: tiap layanan menerbitkan event sekali, dan siapa pun membacanya sesuai kecepatan masing-masing.',
    outcome:
      'Menghilangkan ketergantungan N×N dan memungkinkan pemrosesan feed real-time maupun batch dari aliran data yang sama.',
    steps: {
      'ps-1': {
        shortLabel: 'Fan-Out',
        title: 'Satu event memicu banyak reaksi independen',
        description:
          'Saat pembayaran sukses, `Orders` mengirim 1 event `OrderPaid` ke topic. `Email`, `Analytics`, dan `Warehouse` masing-masing menerima salinannya secara bersamaan.',
        keyIdea: 'Di Message Queue hanya 1 worker mengambil tugas. Di Pub/Sub, SETIAP grup subscriber menerima salinan event.',
      },
    },
  },
  websocket: {
    title: 'WebSocket & Real-Time Push',
    subtitle: 'Koneksi persisten dua arah untuk chat langsung, kursor kolaboratif, dan harga pasar real-time.',
    learningObjectives: [
      'HTTP Polling vs SSE vs WebSockets',
      'Menskalakan WebSocket gateway dengan Redis Pub/Sub',
      'Heartbeat & reconnect dengan jitter',
    ],
    explanation:
      'WebSocket adalah protokol komunikasi dua arah yang menjaga jalur koneksi antara browser dan server tetap terbuka terus-menerus. Dengan koneksi ini, server dapat langsung mendorong data baru ke pengguna kapan saja tanpa menunggu pengguna bertanya terlebih dahulu.\n\nHTTP biasa seperti berkirim surat: tiap kali ingin tahu ada pesan baru, Anda harus mengirim tanya dulu. WebSocket seperti sambungan telepon yang terus terbuka: begitu lawan bicara mengirim pesan, langsung terdengar detik itu juga.',
    coreMechanics: [
      'HTTP 101 Upgrade: Koneksi dimulai lewat HTTPS biasa lalu ditingkatkan menjadi jalur dua arah terbuka.',
      'Pub/Sub Backplane: Gateway memakai Redis Pub/Sub agar pengguna di Server 1 bisa chat dengan pengguna di Server 2.',
      'Ping/Pong Heartbeat: Mendeteksi sinyal HP yang putus diam-diam dan membersihkan koneksi mati.',
    ],
    whenToUse: [
      'Gunakan WebSocket untuk chat dua arah, game multiplayer, dan papan kolaborasi.',
      'Gunakan SSE (Server-Sent Events) jika cukup satu arah dari server ke browser (mis. streaming teks AI).',
    ],
    whenToAvoid: [
      'Hindari WebSocket untuk API CRUD biasa — koneksi terbuka memakan RAM server.',
    ],
    tradeoffs: [
      {
        aspect: 'Koneksi Stateful',
        pros: 'Dorongan data instan (< 20 ms) tanpa pemborosan polling.',
        cons: 'Saat server restart/deploy, koneksi putus — client wajib reconnect dengan jeda acak (jitter).',
      },
    ],
    problem:
      'Menjaga jutaan aplikasi HP dan desktop tetap terhubung real-time tanpa membebani database inti aplikasi.',
    solution:
      'Slack mengakhiri WebSocket di gateway edge regional yang berlangganan saluran perpesanan internal.',
    outcome:
      'Pengiriman pesan dan indikator mengetik terasa instan di skala enterprise global.',
    steps: {
      'ws-1': {
        shortLabel: 'Pub/Sub Fan-Out',
        title: 'Menskalakan WebSocket ke banyak server',
        description:
          'User A terhubung ke Gateway 1, User B ke Gateway 2. Saat A mengirim pesan, Gateway 1 menerbitkan ke Redis Pub/Sub, lalu Gateway 2 mendorongnya ke layar B.',
        keyIdea: 'WebSocket bersifat stateful — Anda butuh Redis Pub/Sub atau NATS sebagai jembatan antar server gateway.',
      },
    },
  },
  'fault-tolerance': {
    title: 'Redundancy & Failover',
    subtitle: 'Merancang sistem yang tetap hidup meski server, rak listrik, atau satu zona data center tumbang.',
    learningObjectives: [
      'Failover Active-Active vs Active-Passive',
      'Heartbeat, pencegahan Split-Brain & Fencing',
      'Graceful degradation & Bulkhead',
    ],
    explanation:
      'Redundancy & Failover (Toleransi Kesalahan) adalah desain agar sistem tetap berjalan normal meskipun ada server, database, atau gedung pusat data yang tiba-tiba mati. Caranya dengan menyiapkan cadangan di lokasi terpisah yang siap menggantikan secara otomatis saat komponen utama bermasalah.\n\nBayangkan pesawat terbang bermesin ganda: jika satu mesin mati di udara, mesin kedua otomatis menopang pesawat agar tetap mendarat dengan selamat. Di sistem backend, salinan aplikasi disebar ke beberapa zona terpisah sehingga jika satu gedung padam, lalu lintas langsung pindah ke gedung lain.',
    coreMechanics: [
      'Active-Active: Semua zona melayani trafik bersamaan; jika satu mati, zona lain langsung menanggung beban.',
      'Active-Passive: Cadangan siaga terus menyalin data dan otomatis naik menjadi utama saat heartbeat putus.',
      'Bulkhead Isolation: Memisahkan kolam koneksi tiap layanan agar 1 layanan lambat tidak menenggelamkan seluruh aplikasi.',
    ],
    whenToUse: [
      'Selalu aktifkan deployment Multi-AZ untuk database produksi, antrean, dan API utama.',
    ],
    whenToAvoid: [
      'Hindari Active-Active tulis lintas benua jika belum benar-benar butuh — sinkronisasi jarak jauh sangat kompleks.',
    ],
    tradeoffs: [
      {
        aspect: 'Biaya Redundansi',
        pros: 'Menghilangkan titik kegagalan tunggal (SPOF) dan mendukung maintenance tanpa downtime.',
        cons: 'Menjalankan kapasitas cadangan di banyak zona menambah biaya server dan transfer data.',
      },
    ],
    problem:
      'Banyak tim mengira sistemnya tahan banting sampai gangguan nyata membuktikan health check mereka salah konfigurasi.',
    solution:
      'Netflix menjalankan Chaos Monkey di jam kerja untuk mematikan server secara acak, memaksa tiap tim membangun layanan yang siap gagal.',
    outcome:
      'Layanan streaming tetap bertahan mulus saat terjadi gangguan besar pada zona cloud AWS.',
    steps: {
      'ft-1': {
        shortLabel: 'Multi-AZ',
        title: 'Bertahan saat satu Availability Zone mati',
        description:
          'Sebar aplikasi dan database ke 3 zona terpisah. Saat AZ-1 mati lampu, Load Balancer dan orkestrator database langsung memindahkan trafik ke AZ-2 dan AZ-3.',
        keyIdea: 'Semua komponen pasti pernah rusak — rancanglah sistem agar kerusakan 1 bagian tidak mematikan pengguna.',
      },
    },
  },
  'timeouts-retries': {
    title: 'Timeouts & Retries',
    subtitle: 'Mengapa menunggu tanpa batas mematikan server Anda, dan cara backoff + jitter mencegah badai retry.',
    learningObjectives: [
      'Connect timeout vs Read timeout',
      'Exponential Backoff + Full Jitter',
      'Idempotency key agar tidak menagih ganda',
    ],
    explanation:
      'Timeout adalah batas waktu maksimal menunggu respons dari layanan lain agar aplikasi tidak menggantung terlalu lama, sedangkan Retry adalah mekanisme mencoba ulang permintaan yang gagal sementara dengan jeda waktu yang makin lama (backoff) dan sedikit acak agar server tujuan tidak kebanjiran.\n\nBayangkan menelepon teman yang sedang sibuk: Timeout berarti menutup telepon setelah 10 kali dering daripada menunggu seharian. Retry berarti menunggu 1 menit, lalu 2 menit, lalu 4 menit sebelum menelepon ulang.',
    coreMechanics: [
      'Wajib Pasang Timeout: Banyak HTTP client bawaan tidak punya batas waktu tunggu — selalu pasang timeout eksplisit.',
      'Exponential Backoff + Full Jitter: Tunggu acak antara `0` hingga `base * 2^percobaan`.',
      'Wajib Idempoten: Jangan ulangi `POST /bayar` tanpa `Idempotency-Key` karena user bisa tertagih 2 kali!',
    ],
    whenToUse: [
      'Pasang timeout di semua panggilan jaringan & database. Gunakan retry ber-jitter untuk gangguan sesaat (503/network glitch).',
    ],
    whenToAvoid: [
      'Jangan pernah retry error 4xx (400 Bad Request, 401 Unauthorized, 404 Not Found) — mengulanginya tidak akan membuatnya berhasil.',
    ],
    tradeoffs: [
      {
        aspect: 'Amplifikasi Retry',
        pros: 'Mengubah gangguan jaringan 1% menjadi tingkat sukses 99,99%.',
        cons: 'Jika 3 lapis service masing-masing retry 3 kali, 1 kegagalan menjadi 27x beban! Batasi retry dengan retry budget.',
      },
    ],
    problem:
      'Retry serentak dari ribuan worker EC2 membanjiri DynamoDB dan S3 tepat saat layanan sedang berusaha pulih.',
    solution:
      'AWS membakukan algoritma Full Jitter di seluruh SDK resminya agar jadwal retry tersebar merata.',
    outcome:
      'Waktu pemulihan layanan jauh lebih cepat dan bebas dari serangan retry buatan sendiri.',
    steps: {
      'tr-1': {
        shortLabel: 'Jitter Retry',
        title: 'Sebar ulang percobaan dengan Backoff + Jitter',
        description:
          'Jika 10.000 client gagal jam 12:00:00 dan semuanya mengulang serentak jam 12:00:01, server yang baru pulih akan langsung tumbang lagi. Tambahkan jeda acak (jitter).',
        keyIdea: 'Jangan pernah retry tanpa timeout, batas maksimal (mis. 3x), dan jeda acak (jitter).',
      },
    },
  },
  'rate-limiting': {
    title: 'Algoritma Rate Limiting',
    subtitle: 'Melindungi API dari bot, spam, dan penyalahgunaan menggunakan Token Bucket & Sliding Window.',
    learningObjectives: [
      'Token Bucket vs Leaky Bucket vs Sliding Window',
      'Rate limiting terdistribusi dengan Redis',
      'Respon 429 Too Many Requests & header Retry-After',
    ],
    explanation:
      'Rate Limiting adalah aturan untuk membatasi jumlah permintaan yang boleh dikirim oleh satu pengguna atau alamat IP dalam jangka waktu tertentu (misalnya maksimal 100 kali per menit). Tujuannya untuk melindungi server dari serangan spam, bot, atau lonjakan trafik yang tidak wajar.\n\nBayangkan kartu antrean wahana bermain yang terisi 10 tiket setiap menit. Pengunjung biasa bisa masuk dengan lancar, tetapi jika ada bot yang mencoba menerobos 1.000 kali dalam satu detik, tiketnya langsung habis dan sistem menolaknya dengan kode 429 (Terlalu Banyak Permintaan).',
    coreMechanics: [
      'Token Bucket: Mengisi token secara stabil dan mengizinkan lonjakan singkat hingga kapasitas ember.',
      'Sliding Window: Menghitung permintaan secara akurat tanpa celah lonjakan di pergantian menit.',
      'Eksekusi Atomik di Redis: Memakai Lua script agar banyak server tidak salah hitung bersamaan.',
    ],
    whenToUse: [
      'Wajib dipasang pada API publik, halaman login/OTP (cegah brute-force), dan endpoint AI/pencarian yang mahal.',
    ],
    whenToAvoid: [
      'Jangan blokir endpoint health check internal atau webhook pembayaran penting di balik kuota user biasa.',
    ],
    tradeoffs: [
      {
        aspect: 'Akurasi vs Memori',
        pros: 'Sliding Window Log akurat 100%.',
        cons: 'Menyimpan tiap timestamp memakan RAM Redis lebih besar dibanding Token Bucket.',
      },
    ],
    problem:
      'Skrip merchant yang mengalami infinite loop bisa membanjiri armada API bersama dan mengganggu merchant lain.',
    solution:
      'Stripe memasang Token Bucket berlapis di Redis (per API key, per IP, dan batas konkurensi) di gerbang API.',
    outcome:
      'Lonjakan beban satu pengguna terisolasi rapi dengan panduan header `Retry-After` yang jelas.',
    steps: {
      'rl-1': {
        shortLabel: 'Token Bucket',
        title: 'Mengizinkan burst sambil membatasi rata-rata',
        description:
          'Tiap user mendapat ember berisi maksimal `B` token yang terisi `R` token/detik. Trafik normal lolos lancar, sementara banjir bot ditolak dengan HTTP `429`.',
        keyIdea: 'Token Bucket menjadi standar industri karena ramah terhadap lonjakan singkat yang sah.',
      },
    },
  },
  'circuit-breaker': {
    title: 'Circuit Breaker',
    subtitle: 'Menghentikan kegagalan berantai saat layanan tujuan melambat atau mati.',
    learningObjectives: [
      'Status Closed, Open, dan Half-Open',
      'Fail-fast agar thread server tidak habis',
      'Respon cadangan (fallback) yang ramah pengguna',
    ],
    explanation:
      'Circuit Breaker adalah mekanisme pengaman yang memutus sementara panggilan ke layanan lain yang sedang bermasalah atau lambat, lalu langsung mengembalikan respons cadangan (fallback). Tujuannya agar gangguan pada satu layanan tidak merembet dan menjatuhkan seluruh sistem.\n\nBayangkan sekring listrik (MCB) di rumah Anda: jika terjadi korsleting di dapur, sekring langsung memutus aliran dalam sepersekian detik agar kabel di seluruh rumah tidak ikut terbakar. Di sistem aplikasi, jika layanan rekomendasi sedang mati, Circuit Breaker langsung menampilkan daftar cadangan agar halaman utama tetap terbuka cepat.',
    coreMechanics: [
      'Closed: Trafik berjalan normal sambil menghitung persentase error.',
      'Open: Panggilan langsung ditolak dalam 1 ms dan dialihkan ke respon cadangan (fallback).',
      'Half-Open: Setelah jeda waktu tertentu, izinkan beberapa request percobaan untuk mengecek apakah layanan sudah sembuh.',
    ],
    whenToUse: [
      'Bungkus setiap panggilan jaringan sinkron ke API pihak ketiga atau microservice non-kritis.',
    ],
    whenToAvoid: [
      'Tidak perlu untuk operasi memori lokal atau tugas antrean asinkron.',
    ],
    tradeoffs: [
      {
        aspect: 'Fail-Fast vs Menunggu',
        pros: 'Mencegah seluruh thread server habis menunggu layanan yang sedang mati.',
        cons: 'Perlu merancang tampilan fallback yang masuk akal bagi pengguna.',
      },
    ],
    problem:
      'Satu layanan rekomendasi yang lambat mengikat seluruh thread API Gateway dan menjatuhkan pemutaran video utama.',
    solution:
      'Netflix membungkus tiap dependensi dengan Circuit Breaker dan kolam thread terpisah beserta respon fallback.',
    outcome:
      'Jika layanan rekomendasi mati, pengguna tetap bisa menonton film tanpa gangguan.',
    steps: {
      'cb-1': {
        shortLabel: 'Putus Cepat',
        title: 'Gagal cepat daripada menghabiskan seluruh thread',
        description:
          'Saat error layanan rekomendasi tembus 50%, Circuit Breaker berubah menjadi OPEN. Request langsung mendapat fallback dalam 1 ms alih-alih menunggu timeout 5 detik.',
        keyIdea: 'Terus memanggil layanan yang sekarat tanpa Circuit Breaker justru mempercepat kematiannya.',
      },
    },
  },
};
