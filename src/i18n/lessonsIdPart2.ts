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
      'REST, gRPC, dan GraphQL adalah tiga paradigma utama komunikasi API: REST memetakan resource ke verb HTTP dan memanfaatkan cache HTTP standar; gRPC memakai Protocol Buffers biner di atas HTTP/2 untuk RPC internal latensi rendah; GraphQL mengekspos skema terketik di satu endpoint agar client memilih field secara presisi.\n\nBayangkan memesan makanan di restoran: **REST** seperti memesan paket menu yang sudah tetap (mudah, standar). **GraphQL** seperti prasmanan di mana Anda mengambil persis lauk yang Anda mau dalam satu piring saja. **gRPC** seperti kode singkat yang diteriakkan koki di dapur — sangat cepat dan ringkas, khusus untuk komunikasi internal antar-service.',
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
      'Message Queue (seperti RabbitMQ atau AWS SQS) adalah buffer asinkron berbasis antrean point-to-point yang memisahkan producer dan consumer, menyediakan load leveling saat trafik melonjak, jaminan at-least-once delivery, serta Dead-Letter Queue (DLQ) untuk pesan gagal.\n\nBayangkan memesan foto pas-foto di studio ramai: daripada membuat Anda berdiri menunggu 15 menit di kasir, kasir mencatat pesanan Anda ke papan antrean (Queue) dan langsung memberi struk dalam 10 detik. Tukang cetak (Worker) di belakang akan memproses antrean tersebut satu per satu dengan kecepatan stabil tanpa membuat kasir macet.',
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
      'Publish/Subscribe (Pub/Sub) adalah pola komunikasi asinkron di mana producer menerbitkan event domain ke topic/stream (seperti Apache Kafka atau SNS) tanpa terikat pada consumer mana pun, sehingga banyak grup subscriber independen dapat memproses salinan event secara paralel.\n\nBayangkan **Pub/Sub** seperti channel YouTube: kreator cukup mengunggah 1 video (`OrderPaid`), lalu semua subscriber (Layanan Email, Analitik, Gudang) otomatis mendapat notifikasi dan memprosesnya masing-masing. Jika besok Anda menambah fitur Poin Loyalitas, cukup subscribe ke channel tersebut tanpa menyentuh kode Checkout sama sekali!',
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
      'WebSocket meningkatkan koneksi HTTP (`101 Switching Protocols`) menjadi saluran TCP full-duplex yang persisten untuk pertukaran frame ber-overhead rendah. Untuk menskalakan ke banyak server gateway stateful, arsitektur menggunakan backplane Pub/Sub (Redis/NATS) serta ping/pong heartbeat.\n\nHTTP biasa itu seperti berkirim surat: tiap kali mau tahu ada pesan baru, Anda harus mengirim surat tanya dulu ("Ada pesan baru?"). **WebSocket** itu seperti sambungan telepon yang terus terbuka: begitu teman Anda bicara, suaranya langsung terdengar di telinga Anda detik itu juga tanpa perlu bertanya berulang kali.',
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
      'Redundancy & Failover menjamin ketersediaan tinggi dengan mereplikasi komponen komputasi dan penyimpanan ke banyak Availability Zones (Multi-AZ) melalui konfigurasi Active-Active atau Active-Passive, dilengkapi deteksi heartbeat, fencing untuk mencegah split-brain, dan isolasi Bulkhead.\n\nBayangkan pesawat terbang bermesin ganda: jika satu mesin mati di udara, mesin kedua otomatis menopang pesawat agar tetap mendarat dengan selamat. Dalam sistem backend, kita menyebar salinan aplikasi dan database ke 3 zona bangunan terpisah (Availability Zones) — jika satu gedung mati lampu, trafik langsung berpindah ke gedung lain dalam hitungan detik.',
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
      'Timeouts membatasi waktu tunggu maksimal pada koneksi TCP dan respons I/O agar thread pool tidak habis tersandera. Retries memulihkan kegagalan sementara (5xx/network glitch) dengan Exponential Backoff + Full Jitter (`random(0, base * 2^attempt)`) dan wajib dipasangkan dengan Idempotency Key.\n\nBayangkan menelepon teman yang sedang sibuk: **Timeout** berarti Anda menutup telepon setelah 10 kali dering alih-alih menunggu seharian. **Retry dengan Backoff + Jitter** berarti Anda menunggu 1 menit, lalu 2 menit, lalu 5 menit (ditambah sedikit waktu acak) sebelum menelepon ulang — bukannya menekan tombol panggil tiap detik.',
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
      'Rate Limiting membatasi laju request per klien, IP, atau API key menggunakan algoritma seperti Token Bucket, Leaky Bucket, atau Sliding Window Counter yang dieksekusi secara atomik di Redis (Lua script) untuk mencegah penyalahgunaan dan mengembalikan HTTP `429 Too Many Requests`.\n\nBayangkan kartu antrean wahana bermain yang otomatis terisi 10 tiket setiap menit (Token Bucket). Pengunjung biasa bisa masuk lancar dan sesekali mengajak teman sekaligus (burst), tapi jika ada bot nakal yang mencoba menerobos 1.000 kali dalam satu detik, tiketnya langsung habis dan satpam menolaknya dengan kode `429 Too Many Requests`.',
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
      'Circuit Breaker adalah state machine tiga status (Closed, Open, Half-Open) yang membungkus panggilan ke layanan eksternal/downstream. Saat rasio kegagalan melewati ambang batas, breaker berpindah ke Open untuk fail-fast dan mengembalikan respons fallback, mencegah kegagalan berantai.\n\nBayangkan sekring listrik (MCB) di rumah Anda: jika terjadi korsleting di dapur, sekring langsung **putus (OPEN)** dalam sepersekian detik agar kabel di seluruh rumah tidak ikut terbakar. Di backend, jika Layanan Rekomendasi sedang mati, Circuit Breaker langsung memutus panggilan ke sana dan menampilkan daftar "Produk Populer" cadangan agar halaman toko tetap terbuka cepat.',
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
