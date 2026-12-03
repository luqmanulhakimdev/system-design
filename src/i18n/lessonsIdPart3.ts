import type { LessonTranslation } from './types';

export const LESSONS_ID_PART3: Record<string, LessonTranslation> = {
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
      'Monolith adalah arsitektur di mana seluruh fitur aplikasi digabung dalam satu program dan satu database yang sama. Sebaliknya, Microservices memecah aplikasi menjadi banyak layanan kecil yang berdiri sendiri, memiliki database masing-masing, dan saling berkomunikasi lewat jaringan.\n\nBayangkan Monolith seperti satu toko serba ada: dapur, kasir, dan gudang ada di satu gedung — mudah diawasi untuk tim kecil. Microservices seperti food court dengan banyak kios terpisah: tiap tim mengelola kios dan dapurnya sendiri, tetapi kurir harus berjalan antar-kios untuk mengantar pesanan.',
    coreMechanics: [
      'Bounded Contexts: Service dipecah berdasarkan domain bisnis (Orders, Billing, Inventory), bukan layer teknis.',
      'Database-per-Service: Tiap microservice memiliki skema datanya sendiri secara privat; akses lintas service lewat API atau event.',
      'Smart Endpoints, Dumb Pipes: Logika ada di service, komunikasi lewat HTTP/gRPC standar atau message broker.',
      'Pola Ketahanan: Setiap panggilan lintas jaringan wajib punya timeout, retry ber-jitter, circuit breaker, dan distributed tracing.',
    ],
    whenToUse: [
      'Pilih Monolith / Modular Monolith saat tim masih kecil-menengah (< 25 engineer), kebutuhan produk berubah cepat, dan butuh transaksi ACID sederhana.',
      'Pilih Microservices saat banyak tim saling menghambat jadwal deploy, ada beban kerja dengan skala berbeda jauh, atau butuh isolasi kepatuhan (PCI-DSS).',
    ],
    whenToAvoid: [
      'Hindari Microservices untuk MVP awal — biaya operasionalnya akan memperlambat rilis fitur secara drastis.',
      'Jangan memecah service jika tabel database masih dipakai bersama atau tetap harus deploy berbarengan (Distributed Monolith).',
    ],
    tradeoffs: [
      {
        aspect: 'Deploy & Kecepatan Tim',
        pros: 'Monolith: satu pipeline simpel. Microservices: tiap tim bisa deploy independen 20+ kali/hari.',
        cons: 'Monolith: tim besar antre rilis. Microservices: butuh CI/CD matang & contract test.',
      },
      {
        aspect: 'Performa & Latensi',
        pros: 'Monolith: panggilan fungsi di memori hitungan nanodetik & SQL JOIN tunggal.',
        cons: 'Microservices: hop jaringan milidetik, serialisasi, dan tanpa SQL JOIN lintas DB.',
      },
      {
        aspect: 'Isolasi Kegagalan',
        pros: 'Microservices: memory leak di Rekomendasi tidak menjatuhkan Checkout.',
        cons: 'Monolith: satu crash fatal menjatuhkan seluruh proses.',
      },
    ],
    problem:
      'Monolith Ruby on Rails Shopify tumbuh hingga jutaan baris kode. Rewrite total ke microservices akan menghentikan fitur bertahun-tahun, namun coupling yang tidak terkendali berisiko menimbulkan bug lintas domain.',
    solution:
      'Shopify memperkuat Modular Monolith (membatasi batas modul dengan Packwerk) sambil mengekstrak hanya workload berskala ekstrem (Checkout & Storefront) lewat proxy Strangler Fig.',
    outcome:
      'Tim tetap menikmati development lokal yang cepat sekaligus mengisolasi lonjakan Black Friday hingga 99,99% uptime.',
    steps: {
      'mvm-1': {
        shortLabel: 'Monolith',
        title: 'Satu aplikasi, satu deploy',
        description:
          'Toko Anda adalah monolith: satu codebase berisi semua fitur (akun, katalog, pesanan, pembayaran) dideploy sebagai satu unit di belakang load balancer dan berbagi satu database.',
        keyIdea: 'Banyak perusahaan besar berjalan di atas monolith selama bertahun-tahun. Arsitektur ini sangat baik — sampai batas skalanya tiba.',
      },
      'mvm-2': {
        shortLabel: 'Masalah Skala',
        title: 'Deploy terikat & blast radius',
        description:
          'Saat tim mencapai 60 engineer, semua merge ke repo yang sama. Memory leak di modul gambar menjatuhkan checkout. Perbaikan typo CSS harus antre test suite 40 menit.',
        keyIdea: 'Rasa sakit monolith jarang soal performa teknis — melainkan coupling antar tim dan luasnya dampak error.',
      },
      'mvm-3': {
        shortLabel: 'Pecah Domain',
        title: 'Pecah berdasarkan kapabilitas bisnis',
        description:
          'Pecahlah mengikuti batas domain bisnis: Catalog, Orders, dan Payments. Tiap tim memiliki service dan jadwal deploy independen.',
        keyIdea: 'Selaraskan batas service dengan tim produk yang otonom.',
      },
      'mvm-4': {
        shortLabel: 'Database Sendiri',
        title: 'Database per service',
        description:
          'Berikan tiap service penyimpanan data privatnya sendiri agar perubahan skema di Catalog tidak merusak Orders.',
        keyIdea: 'Database privat menegakkan decoupling sejati antar tim.',
      },
      'mvm-5': {
        shortLabel: 'Jaringan',
        title: 'Kini ada jaringan di tengah',
        description:
          'Panggilan fungsi di memori memakan ~10 ns. Panggilan HTTP/gRPC lintas service memakan 2–20 ms, bisa timeout, dan butuh retry serta tracing.',
        keyIdea: 'Microservices menukar kesederhanaan proses tunggal dengan kompleksitas jaringan.',
      },
      'mvm-6': {
        shortLabel: 'Monolith Tersebar',
        title: 'Waspadai distributed monolith',
        description:
          'Jika Service A tidak bisa deploy tanpa Service B dan semua request berantai sinkron, Anda mewarisi kerumitan monolith ditambah latensi jaringan.',
        keyIdea: 'Distributed monolith adalah skenario terburuk dari kedua dunia.',
      },
      'mvm-7': {
        shortLabel: 'SQL JOIN?',
        title: 'Bagaimana cara JOIN lintas service?',
        description:
          'Dashboard butuh data Order + Nama User + Judul Produk yang kini tersebar di 3 database milik 3 tim berbeda.',
        keyIdea: 'Query lintas service tidak bisa memakai SQL JOIN; memanggil 3 API per baris memicu bencana N+1 RPC.',
      },
      'mvm-8': {
        shortLabel: 'Salinan Lokal',
        title: 'Event-driven local read copies',
        description:
          'Publikasikan event ke Kafka agar Orders Service menyimpan salinan baca lokal yang ringkas sehingga query kembali cepat.',
        keyIdea: 'Tukarkan konsistensi instan dengan eventual consistency dan nol runtime coupling.',
      },
      'mvm-9': {
        shortLabel: 'Kontrak API',
        title: 'Pengujian skema & kontrak',
        description:
          'Gunakan skema berversi (Protobuf / OpenAPI) dan contract test di CI agar perubahan field tidak merusak consumer di produksi.',
        keyIdea: 'Skema backward-compatible memungkinkan service deploy dalam urutan apa pun.',
      },
      'mvm-10': {
        shortLabel: 'Memilih',
        title: 'Kapan memilih yang mana?',
        description:
          'Mulailah dengan Modular Monolith. Ekstrak menjadi microservice hanya saat Anda benar-benar menemui bottleneck skala atau otonomi tim.',
        keyIdea: 'Microservices prematur memperlambat tim kecil.',
      },
      'mvm-11': {
        shortLabel: 'Strangler Fig',
        title: 'Migrasi Strangler Fig',
        description:
          'Pasang routing proxy di depan monolith dan alihkan trafik `/payments` dari 1% -> 10% -> 100% ke service baru secara bertahap tanpa rewrite total.',
        keyIdea: 'Strangler Fig memberi rollback instan jika service baru bermasalah.',
      },
      'mvm-12': {
        shortLabel: 'Ringkasan',
        title: 'Arsitektur adalah sebuah spektrum',
        description:
          'Monolith unggul dalam kesederhanaan; Microservices unggul dalam otonomi dan isolasi skala besar. Gunakan Strangler Fig untuk berevolusi saat dibutuhkan.',
        keyIdea: 'System design yang baik menyesuaikan kompleksitas arsitektur dengan tim dan skala Anda.',
      },
    },
  },
  'service-discovery': {
    title: 'Service Discovery & Gateways',
    subtitle: 'Cara microservices saling menemukan alamat IP dinamis di lingkungan container yang selalu berubah.',
    learningObjectives: [
      'Mengapa IP statis gagal di Kubernetes/ECS',
      'Client-side vs Server-side discovery & API Gateway',
      'Service Registry (Consul / etcd / CoreDNS)',
    ],
    explanation:
      'Service Discovery adalah mekanisme agar layanan-layanan di server cloud yang alamat IP-nya sering berubah dapat saling menemukan satu sama lain secara otomatis. Setiap layanan mendaftarkan alamatnya ke daftar pusat (Service Registry), sehingga layanan lain cukup menanyakan alamat tujuan ke daftar tersebut.\n\nBayangkan resepsionis hotel: setiap karyawan baru melapor nomor kamarnya ke resepsionis. Saat layanan Orders ingin menghubungi Payments, Orders cukup bertanya ke resepsionis tanpa perlu menghafal nomor kamar yang bisa berubah setiap kali server di-restart.',
    coreMechanics: [
      'Service Registry: Penyimpanan konsisten (etcd, Consul) berisi daftar `{ nama_service -> [IP sehat] }`.',
      'Server-Side Discovery: Client memanggil Gateway / Service VIP yang otomatis meneruskan ke pod sehat.',
      'Client-Side Discovery: Client membaca registry langsung dan membagi beban secara lokal (gRPC + Envoy xDS).',
    ],
    whenToUse: [
      'Wajib digunakan pada arsitektur multi-service di Kubernetes, Nomad, atau VM auto-scaling.',
    ],
    whenToAvoid: [
      'Tidak diperlukan untuk aplikasi monolith tunggal yang hanya berbicara ke 1–2 database statis.',
    ],
    tradeoffs: [
      {
        aspect: 'Client-Side vs Server-Side',
        pros: 'Client-side menghilangkan satu hop jaringan.',
        cons: 'Server-side (K8s Service / API Gateway) menjaga kode aplikasi tetap sederhana dan bebas bahasa.',
      },
    ],
    problem:
      'Cache DNS bawaan bahasa pemrograman membuat client terus memanggil IP container lama yang sudah dimatikan.',
    solution:
      'Uber memakai sidecar proxy (Envoy) yang mendapat pembaruan daftar IP secara real-time dalam milidetik lewat control plane xDS.',
    outcome:
      'Panggilan RPC gagal nyaris nol saat deploy cepat dan auto-scaling.',
    steps: {
      'sd-1': {
        shortLabel: 'Daftar & Cari',
        title: 'Registry dinamis + DNS dengan health check',
        description:
          'Saat pod `Payments` menyala di `10.0.4.19`, ia mendaftar ke Service Registry. `Orders` mencari `payments.internal` dan hanya mendapat IP yang sehat.',
        keyIdea: 'Jangan pernah hardcode alamat IP di microservices — gunakan nama logis yang di-resolve secara dinamis.',
      },
    },
  },
  'consistent-hashing': {
    title: 'Consistent Hashing',
    subtitle: 'Meminimalkan perpindahan data cache dan shard saat jumlah server bertambah atau berkurang.',
    learningObjectives: [
      'Mengapa hash(key) % N rusak saat resize',
      'Hash Ring & pencarian searah jarum jam',
      'Virtual Nodes (vnodes) untuk pembagian merata',
    ],
    explanation:
      'Consistent Hashing adalah teknik membagi dan menyebarkan data ke banyak server cache atau database dengan memetakan server dan kunci data ke dalam sebuah lingkaran virtual. Keunggulannya, saat ada server baru ditambahkan atau dimatikan, hanya sebagian kecil data yang perlu dipindahkan.\n\nJika membagi data dengan rumus biasa (sisa bagi jumlah server), menambah 1 server baru akan memaksa hampir semua data pindah tempat sehingga cache mendadak kosong. Consistent Hashing menyusun server di atas lingkaran jam: saat server baru masuk, hanya data di sebelahnya saja yang bergeser.',
    coreMechanics: [
      'Hash Ring: Memetakan IP server dan kunci data ke ruang angka melingkar `0..2³²-1`.',
      'Virtual Nodes: Tiap server fisik didaftarkan 100+ kali di titik acak lingkaran agar beban tersebar merata.',
    ],
    whenToUse: [
      'Gunakan untuk cache terdistribusi (Redis Cluster/Memcached), KV store ter-shard (Cassandra), dan sticky routing.',
    ],
    whenToAvoid: [
      'Tidak cocok jika Anda butuh pencarian rentang berurutan (`BETWEEN A AND Z`).',
    ],
    tradeoffs: [
      {
        aspect: 'Jumlah Virtual Nodes',
        pros: 'Lebih banyak vnodes = beban antar server lebih seimbang.',
        cons: 'Lebih banyak vnodes = tabel pencarian di memori sedikit lebih besar.',
      },
    ],
    problem:
      'Tiap server Discord (Guild) hidup di memori node tertentu; modulo biasa akan memutus jutaan user tiap kali ada node restart.',
    solution:
      'Discord memakai Consistent Hashing untuk memetakan `guild_id` ke node sehingga hanya irisan kecil yang berpindah saat rolling deploy.',
    outcome:
      'Distribusi memori stabil dan gangguan minimal saat cluster diperbesar.',
    steps: {
      'ch-1': {
        shortLabel: 'Hash Ring',
        title: 'Hanya ~1/N kunci yang berpindah saat scaling',
        description:
          'Dengan meletakkan server dan kunci di atas Hash Ring, menambah Node 4 hanya memindahkan ~25% kunci alih-alih 75% seperti modulo biasa.',
        keyIdea: 'Tambahkan 100–200 Virtual Nodes per server fisik agar pembagian beban tetap rata.',
      },
    },
  },
  'sagas-distributed-tx': {
    title: 'Sagas & Distributed Transactions',
    subtitle: 'Mengatur alur kerja multi-langkah lintas microservices tanpa kunci global 2-Phase Commit.',
    learningObjectives: [
      'Mengapa 2-Phase Commit tidak cocok di microservices',
      'Saga Choreography vs Orchestration',
      'Transaksi kompensasi (undo) untuk rollback bersih',
    ],
    explanation:
      'Pola Saga adalah cara menjaga konsistensi data ketika satu proses bisnis melibatkan beberapa layanan dan database yang terpisah. Alih-alih mengunci semua database sekaligus, Saga menjalankan transaksi secara bertahap dan otomatis menjalankan pembatalan (kompensasi) jika salah satu tahap gagal.\n\nBayangkan memesan paket liburan online: pesan tiket pesawat, pesan hotel, lalu bayar. Karena maskapai, hotel, dan bank punya sistem terpisah, jika pembayaran gagal di langkah terakhir, Saga otomatis membatalkan hotel lalu membatalkan tiket pesawat agar data kembali rapi.',
    coreMechanics: [
      'Choreography: Tiap service memancarkan event dan bereaksi (bagus untuk 2–3 langkah).',
      'Orchestration: Satu koordinator pusat (seperti Temporal) mengatur tiap langkah dan rollback-nya (terbaik untuk 4+ langkah).',
      'Compensating Action: Aksi pembatalan bisnis (`RefundPayment`, `RestockItem`).',
    ],
    whenToUse: [
      'Gunakan Saga saat alur bisnis melintasi beberapa microservices yang masing-masing punya database sendiri.',
    ],
    whenToAvoid: [
      'Jika semua tabel berada di satu database, cukup pakai transaksi SQL ACID biasa — jauh lebih sederhana!',
    ],
    tradeoffs: [
      {
        aspect: 'Tanpa Isolasi Antar Langkah',
        pros: 'Throughput tinggi dan bebas lock global lintas service.',
        cons: 'Status sementara (seperti "Menunggu Pembayaran") sempat terlihat sebelum Saga selesai atau di-undo.',
      },
    ],
    problem:
      'Alur pembayaran pengemudi atau penyelesaian trip bisa terhenti di tengah jalan antara ledger, cek fraud, dan transfer bank.',
    solution:
      'Uber memelopori Cadence/Temporal: orkestrator alur kerja tahan banting yang menyimpan tiap langkah dan otomatis menjalankan kompensasi saat gagal.',
    outcome:
      'Nol transaksi nyangkut meski server restart atau sistem bank pihak ketiga gangguan.',
    steps: {
      'sg-1': {
        shortLabel: 'Alur Saga',
        title: 'Commit lokal bertahap + kompensasi undo',
        description:
          'Pesan Terbang -> Pesan Hotel -> Bayar. Jika Bayar gagal, Saga Orchestrator otomatis memanggil `CancelHotel` dan `CancelFlight`.',
        keyIdea: 'Saga mengganti satu kunci global yang lambat dengan rangkaian transaksi lokal + aksi undo jika gagal.',
      },
    },
  },
  'api-gateway-jwt': {
    title: 'Authentication (JWT & OAuth)',
    subtitle: 'Memverifikasi identitas pengguna di gerbang API menggunakan JWT, OAuth2, dan TLS.',
    learningObjectives: [
      'Verifikasi JWT stateless di API Gateway',
      'Access token berumur pendek + rotasi refresh token',
      'Pertahanan berlapis antar layanan internal',
    ],
    explanation:
      'Authentication (Autentikasi) adalah proses memverifikasi identitas pengguna ("Siapa Anda?") sebelum mengizinkannya masuk ke dalam sistem. Umumnya sistem memakai token seperti JWT yang ditandatangani secara digital di gerbang masuk (API Gateway) agar layanan di belakangnya tidak perlu mengecek password berulang kali.\n\nBayangkan pemeriksaan paspor di bandara: petugas memeriksa paspor Anda satu kali di gerbang depan, lalu menempelkan stiker identitas agar semua loket di dalam bandara langsung memercayai identitas Anda.',
    coreMechanics: [
      'Asymmetric JWT (RS256/EdDSA): Auth service menandatangani token dengan private key; Gateway memverifikasi memakai public key JWKS.',
      'Refresh Token Rotation: Refresh token berumur panjang disimpan di database agar sesi bisa dicabut seketika jika perangkat hilang.',
    ],
    whenToUse: [
      'Gunakan API Gateway untuk memusatkan cek JWT, CORS, dan rate limit saat Anda punya banyak layanan backend.',
    ],
    whenToAvoid: [
      'Jangan menaruh logika bisnis rumit di dalam API Gateway — jaga agar tetap tipis dan cepat.',
    ],
    tradeoffs: [
      {
        aspect: 'Stateless JWT vs Session DB',
        pros: 'JWT menghilangkan kebutuhan query database di setiap request.',
        cons: 'Mencabut JWT yang terlanjur dicuri sebelum kedaluwarsa butuh TTL pendek atau daftar blokir di Redis.',
      },
    ],
    problem:
      'Memanggil server Auth pusat pada setiap panggilan API menciptakan kemacetan besar dan titik kegagalan tunggal.',
    solution:
      'Layanan menyimpan salinan public key JWKS di memori lokal dan memverifikasi tanda tangan JWT tanpa panggilan jaringan.',
    outcome:
      'Verifikasi identitas tetap berjalan sub-milidetik bahkan saat server Auth sedang restart.',
    steps: {
      'ag-1': {
        shortLabel: 'Verifikasi',
        title: 'Verifikasi terpusat di pintu gerbang',
        description:
          'API Gateway memvalidasi tanda tangan JWT sekali di depan, menyisipkan header internal `X-User-Id`, lalu meneruskan request ke service tujuan.',
        keyIdea: 'Buat umur JWT singkat (5–15 menit) karena token stateless sulit dicabut sebelum kedaluwarsa.',
      },
    },
  },
  authorization: {
    title: 'Authorization (RBAC & ABAC)',
    subtitle: 'Mengatur apa saja yang boleh dilihat, diubah, atau dihapus oleh pengguna yang sudah login.',
    learningObjectives: [
      'Authentication (Siapa kamu?) vs Authorization (Boleh apa?)',
      'RBAC (berbasis Peran) vs ABAC vs ReBAC',
      'Mencegah celah IDOR (akses data milik orang lain)',
    ],
    explanation:
      'Authorization (Otorisasi) adalah proses memeriksa hak akses pengguna yang sudah login ("Apa yang boleh Anda lakukan?"). Pemeriksaan ini wajib dilakukan di server (misalnya berdasarkan peran atau kepemilikan data) agar pengguna tidak bisa mengakses atau menghapus data milik orang lain.\n\nJika Authentication adalah menunjukkan KTP untuk masuk gedung kantor, Authorization adalah kartu akses yang hanya bisa membuka pintu divisi Anda sendiri — bukan ruang brankas atau ruang direktur.',
    coreMechanics: [
      'RBAC: Pengguna diberi peran (`admin`, `editor`, `viewer`), dan peran menentukan hak akses.',
      'ABAC: Aturan berbasis atribut (`user.divisi === dokumen.divisi`).',
      'ReBAC (Google Zanzibar): Izin berbasis relasi grafik ("Alice adalah editor Folder X").',
    ],
    whenToUse: [
      'Mulailah dengan RBAC + cek kepemilikan (`WHERE id = $1 AND owner_id = $2`). Gunakan ReBAC jika punya fitur sharing bersarang ala Google Drive.',
    ],
    whenToAvoid: [
      'Jangan hanya menyembunyikan tombol di frontend React tanpa memvalidasi hak akses yang sama di backend API!',
    ],
    tradeoffs: [
      {
        aspect: 'RBAC vs ReBAC',
        pros: 'RBAC sederhana dan cepat di-query di SQL.',
        cons: 'RBAC kewalahan untuk hierarki sharing per-dokumen (gunakan ReBAC untuk kasus itu).',
      },
    ],
    problem:
      'Produk seperti Google Drive, Docs, dan YouTube membutuhkan pengecekan izin folder/grup bersarang yang konsisten di miliaran file.',
    solution:
      'Google membangun Zanzibar, mesin otorisasi berbasis grafik dengan token konsistensi agar izin yang baru dicabut langsung berlaku.',
    outcome:
      'Pengecekan izin di bawah 10 ms secara global tanpa kebocoran akses.',
    steps: {
      'authz-1': {
        shortLabel: 'Cek Izin',
        title: 'Wajib cek peran & kepemilikan di tiap request',
        description:
          'Meski User #42 punya JWT valid, ia dilarang mengakses `/invoices/99` milik User #7. Server memverifikasi `ownerId === user.id` sebelum membalas.',
        keyIdea: 'Jangan pernah percaya `user_id` atau `role` yang dikirim client — selalu cek hak akses di server.',
      },
    },
  },
  'encryption-secrets': {
    title: 'Encryption & Secrets',
    subtitle: 'Melindungi data di perjalanan (TLS), di disk (AES-256), password (Argon2), dan API key (Vault/KMS).',
    learningObjectives: [
      'Enkripsi in-transit (TLS) vs at-rest (AES-256)',
      'Hashing password (Argon2/bcrypt) vs enkripsi biasa',
      'Mengelola API key dengan KMS & Vault (jangan di Git)',
    ],
    explanation:
      'Enkripsi & Manajemen Rahasia adalah cara melindungi data sensitif di tiga kondisi: saat dikirim lewat jaringan (memakai HTTPS/TLS), saat disimpan di disk atau database (memakai enkripsi AES-256), dan saat menyimpan password (memakai hash satu arah seperti Argon2id agar password asli tidak bisa dibaca siapa pun).\n\nBayangkan mengirim dokumen rahasia: HTTPS seperti koper terkunci saat dibawa kurir di jalan, enkripsi disk seperti brankas di kantor tujuan, dan hash password seperti mesin pengacak satu arah sehingga bahkan admin server tidak tahu password asli Anda.',
    coreMechanics: [
      'TLS 1.3: Melindungi token dan password saat melewati jaringan publik.',
      'Envelope Encryption (KMS): Kunci data mengenkripsi baris, dan Master Key di KMS melindungi kunci data tersebut.',
      'Password Hashing: Wajib memakai Argon2id atau bcrypt dengan salt acak per pengguna.',
    ],
    whenToUse: [
      'Selalu aktifkan HTTPS/TLS di mana saja, enkripsi disk di semua database, dan gunakan Secrets Manager di produksi.',
    ],
    whenToAvoid: [
      'Jangan pernah membuat algoritma kriptografi sendiri, dan jangan pernah commit file `.env` berisi API key ke Git!',
    ],
    tradeoffs: [
      {
        aspect: 'Enkripsi Kolom vs Kemudahan Cari',
        pros: 'Mengenkripsi kolom sensitif melindungi data meski file backup SQL bocor.',
        cons: 'Kolom terenkripsi tidak bisa dicari memakai `LIKE "%kata%"` — gunakan blind index untuk pencarian tepat.',
      },
    ],
    problem:
      'Password database statis yang disalin ke puluhan server sulit diganti berkala dan berbahaya jika bocor.',
    solution:
      'Tiap pod aplikasi memverifikasi identitasnya ke HashiCorp Vault dan mendapat kredensial Postgres sementara yang otomatis hangus dalam 1 jam.',
    outcome:
      'Kredensial yang bocor cepat kedaluwarsa dan seluruh akses rahasia tercatat di audit log.',
    steps: {
      'es-1': {
        shortLabel: '3 Lapisan',
        title: 'Pertahanan berlapis: Transit, Rest, dan Secrets',
        description:
          'Enkripsi trafik dengan TLS 1.3, enkripsi disk database dengan AES-256, hash password dengan Argon2, dan ambil API key saat runtime dari Vault.',
        keyIdea: 'Jangan pernah simpan `.env` atau API key di Git — gunakan Secrets Manager.',
      },
    },
  },
  'monitoring-observability': {
    title: 'Monitoring & Observability',
    subtitle: 'Memahami apa yang rusak dan mengapa memakai Metrics, Structured Logs, dan Distributed Tracing.',
    learningObjectives: [
      'Tiga Pilar: Metrics, Logs, dan Traces',
      'Metode RED (Rate, Errors, Duration) & SLIs/SLOs',
      'Propagasi trace_id lintas layanan',
    ],
    explanation:
      'Observability adalah kemampuan memahami kondisi internal sistem hanya dengan melihat data keluaran yang dikumpulkannya: Metrics (angka statistik), Logs (catatan kejadian), dan Traces (jejak perjalanan permintaan antar-layanan). Dengan tiga data ini, tim dapat menemukan akar masalah gangguan dengan cepat.\n\nBayangkan dokter memeriksa pasien: Metrics seperti termometer yang memberi tahu ada demam; Tracing seperti foto rontgen yang menunjukkan di mana letak sumbatannya; dan Logs adalah catatan detail tentang penyebabnya.',
    coreMechanics: [
      'RED Metrics: Pantau Request Rate, Error Rate, dan Duration (P50/P95/P99) tiap service.',
      'OpenTelemetry (OTel): Menyisipkan `trace_id` yang sama melewati batas HTTP/gRPC dan antrean.',
      'Tail-Based Sampling: Simpan 100% trace yang error/lambat, dan sampling 1% trafik sehat untuk menghemat biaya.',
    ],
    whenToUse: [
      'Pasang JSON logging terstruktur dan metrik RED sejak hari pertama di produksi.',
    ],
    whenToAvoid: [
      'Jangan pernah mencatat data sensitif (password, nomor kartu kredit) ke dalam log!',
    ],
    tradeoffs: [
      {
        aspect: 'Detail Telemetri vs Biaya',
        pros: 'Menyimpan 100% trace menangkap semua bug langka.',
        cons: 'Biaya penyimpanan telemetri di trafik tinggi bisa melebihi biaya server — gunakan sampling cerdas.',
      },
    ],
    problem:
      'Angka rata-rata menyembunyikan kegagalan checkout serius yang menimpa 0,5% merchant pada shard tertentu.',
    solution:
      'Menyebarkan `trace_id` dan `shard_id` ke semua layanan sehingga engineer bisa memilah latensi P99 per shard dalam hitungan detik.',
    outcome:
      'Waktu perbaikan insiden (MTTR) turun drastis dan alert palsu berkurang.',
    steps: {
      'obs-1': {
        shortLabel: '3 Pilar',
        title: 'Menghubungkan Metrics, Logs, dan Traces',
        description:
          'Alert berbunyi (Metric) -> Buka trace lambat `trace_id=9f2a` (Trace) -> Baca detail error SQL-nya (Log).',
        keyIdea: 'Metrics memberi tahu ada yang salah; Traces menunjukkan di mana; Logs menjelaskan mengapa.',
      },
    },
  },
  'testing-pyramid': {
    title: 'Testing (Unit, Integration, E2E)',
    subtitle: 'Menangkap bug sebelum pengguna merasakannya tanpa memperlambat tim dengan test yang lambat.',
    learningObjectives: [
      'Piramida Testing: Unit -> Integration -> E2E',
      'Contract Testing untuk microservices',
      'Load & Chaos Testing sebelum peluncuran besar',
    ],
    explanation:
      'Piramida Testing adalah strategi menyusun pengujian perangkat lunak secara berimbang: banyak Unit Test (menguji fungsi kecil dengan cepat), secukupnya Integration Test (menguji hubungan antar-komponen dan database), dan sedikit End-to-End Test (menguji alur lengkap dari sudut pandang pengguna).\n\nBayangkan merakit mobil: Unit Test mengecek tiap komponen kecil seperti busi dan kampas rem secara terpisah. Integration Test mengecek apakah mesin dan transmisi bekerja harmonis bersama. End-to-End Test mengendarai mobil jadi di lintasan uji dari menyalakan kunci sampai mengerem.',
    coreMechanics: [
      'Unit Tests: Menguji aturan bisnis murni secara terisolasi (milidetik, deterministik).',
      'Integration Tests: Menjalankan database Postgres/Redis asli di container Docker untuk memverifikasi query SQL & API.',
      'Load Testing (k6 / Locust): Menyimulasikan lonjakan trafik 10x di staging sebelum promo besar.',
    ],
    whenToUse: [
      'Jalankan Unit Test + Lint di tiap Pull Request (< 2 menit); jalankan Integration + E2E kritis sebelum merge ke `main`.',
    ],
    whenToAvoid: [
      'Hindari me-mock database di integration test — mock SQL menyembunyikan bug index dan constraint yang sebenarnya.',
    ],
    tradeoffs: [
      {
        aspect: 'Cakupan Test vs Kecepatan',
        pros: 'Test yang baik memberi rasa aman saat melakukan refactoring kode.',
        cons: 'Terlalu banyak menguji detail internal pribadi membuat kode sulit diubah — ujilah perilaku luarnya.',
      },
    ],
    problem:
      'Menjalankan seluruh test suite pada tiap perubahan kecil memakan waktu terlalu lama.',
    solution:
      'Stripe memakai pemilihan test berbasis grafik dependensi (hanya menjalankan test yang terdampak perubahan) plus sandbox terisolasi.',
    outcome:
      'Engineer bisa merge kode puluhan kali sehari dengan aman tanpa menunggu CI berjam-jam.',
    steps: {
      'tst-1': {
        shortLabel: 'Piramida',
        title: 'Unit test cepat di dasar, E2E fokus di puncak',
        description:
          'Jalankan ratusan Unit test dalam hitungan detik, Integration test terhadap DB nyata di CI, dan beberapa alur kritis E2E sebelum rilis.',
        keyIdea: 'Piramida terbalik (kebanyakan E2E UI yang lambat) membuat CI rapuh dan tidak dipercaya tim.',
      },
    },
  },
  'blue-green-canary': {
    title: 'CI/CD & Deployments',
    subtitle: 'Merilis kode baru ke produksi lewat pipeline otomatis dengan nol downtime dan rollback instan.',
    learningObjectives: [
      'Pipeline CI/CD otomatis (Build -> Test -> Deploy)',
      'Cutover instan Blue-Green vs Canary bertahap',
      'Rollback otomatis berbasis SLO error rate',
    ],
    explanation:
      'Blue-Green & Canary Deployment adalah dua cara merilis versi aplikasi baru ke server produksi tanpa membuat pengguna mengalami gangguan (zero downtime). Blue-Green memindahkan seluruh trafik sekaligus ke lingkungan baru yang sudah siap, sedangkan Canary merilis ke sebagian kecil pengguna dulu (misalnya 5%) sebelum dilepas ke 100%.\n\nBayangkan mengganti ban mobil tanpa berhenti: dengan Blue-Green, Anda menyiapkan mobil kedua yang identik lalu memindahkan penumpang sekaligus. Dengan Canary, Anda menguji versi baru ke 5% penumpang dulu — jika aman baru naikkan ke 100%, jika error langsung kembalikan.',
    coreMechanics: [
      'Blue-Green: Dua lingkungan identik; alihkan router dari Blue ke Green sekaligus.',
      'Canary: Geser trafik 1% -> 5% -> 25% -> 100% sambil memantau grafik error 5xx.',
      'Expand-and-Contract DB: Pastikan migrasi database selalu kompatibel dengan versi lama dan baru bersamaan.',
    ],
    whenToUse: [
      'Gunakan Canary untuk layanan konsumen bertrafik tinggi; gunakan Blue-Green saat butuh pergantian lingkungan yang bersih.',
    ],
    whenToAvoid: [
      'Jangan langsung menghapus kolom database yang masih dipakai kode versi lama saat sedang canary rollout.',
    ],
    tradeoffs: [
      {
        aspect: 'Biaya Infrastruktur',
        pros: 'Rollback instan cukup dengan mengembalikan bobot trafik ke 0%.',
        cons: 'Blue-Green sementara membutuhkan kapasitas server 2x lipat selama proses rilis.',
      },
    ],
    problem:
      'QA manual tidak mungkin menangkap semua kasus aneh di miliaran perangkat dan kondisi jaringan berbeda.',
    solution:
      'Meta merilis kode ke karyawan internal dulu, lalu ke 1% trafik luar dengan deteksi anomali otomatis yang menghentikan rilis jika error naik.',
    outcome:
      'Kecepatan rilis sangat tinggi dengan gangguan pengguna yang minimal.',
    steps: {
      'bg-1': {
        shortLabel: 'Canary 5%',
        title: 'Menguji di produksi pada 5% trafik',
        description:
          'Deploy `v2` berdampingan dengan `v1` dan arahkan 5% pengguna ke `v2`. Pantau latensi P99 dan error 5xx selama 10 menit sebelum naik ke 100%.',
        keyIdea: 'Selalu buat migrasi database backward-compatible agar `v1` dan `v2` bisa berjalan bersamaan.',
      },
    },
  },
  'url-shortener': {
    title: 'Merancang URL Shortener',
    subtitle: 'Arsitektur lengkap untuk 100 juta redirect harian dengan Base62 dan caching Redis.',
    learningObjectives: [
      'Estimasi kapasitas read-heavy (100:1)',
      'Pembuatan ID Base62 bebas tabrakan',
      'Redirect 301 vs 302 & pencatatan analitik asinkron',
    ],
    explanation:
      'URL Shortener adalah sistem yang mengubah tautan web panjang menjadi kode pendek (misalnya 7 karakter) lalu mengarahkan pengguna kembali ke tautan aslinya saat kode tersebut diklik. Karena orang jauh lebih sering mengklik link daripada membuatnya, sistem ini mengandalkan cache memori (Redis) agar pengalihan berlangsung sangat cepat.\n\nBayangkan kode pendek 7 huruf seperti nomor loker singkat yang mewakili alamat gudang yang sangat panjang: saat jutaan orang mengklik link tersebut, sistem cukup mencocokkannya di memori cepat tanpa selalu membebani database utama.',
    coreMechanics: [
      'Encoding Base62: Mengubah angka ID unik menjadi 7 karakter `[0-9a-zA-Z]` (3,5 triliun kombinasi).',
      'Redis Read Cache: Menyerap >95% trafik klik agar tidak menghantam database utama.',
      'Analitik Asinkron: Catat jumlah klik lewat Kafka di latar belakang agar tidak memperlambat redirect pengguna.',
    ],
    whenToUse: [
      'Pola ideal untuk sistem apa pun yang didominasi pembacaan kunci sederhana (URL shortener, pastebin, QR redirect).',
    ],
    whenToAvoid: [
      'Jangan pakai ID berurutan tanpa pengacakan jika kompetitor bisa menebak jumlah link harian Anda.',
    ],
    tradeoffs: [
      {
        aspect: 'Redirect 301 vs 302',
        pros: '301 di-cache browser sehingga meringankan beban server.',
        cons: '301 membutakan analitik klik Anda; gunakan 302 jika butuh statistik klik akurat.',
      },
    ],
    problem:
      'Link viral yang dibagikan di TV atau media sosial bisa memicu 50.000+ klik per detik pada satu kode pendek.',
    solution:
      'Bitly menggabungkan edge caching terdistribusi, KV store ber-consistent-hashing, dan pipeline klik Kafka asinkron.',
    outcome:
      'Redirect global di bawah 10 ms lengkap dengan dashboard statistik real-time.',
    steps: {
      'url-1': {
        shortLabel: 'Jalur Tulis',
        title: 'Memendekkan URL dengan Base62',
        description:
          'User mengirim URL panjang. Generator ID mengeluarkan angka unik 64-bit, mengubahnya menjadi 7 karakter Base62, lalu menyimpannya ke database.',
        keyIdea: '62⁷ = 3,5 triliun kode unik — cukup untuk 100 tahun pada kecepatan 1.000 URL/detik.',
      },
      'url-2': {
        shortLabel: 'Jalur Baca',
        title: '100rb/detik redirect lewat Redis + Analitik Asinkron',
        description:
          'Redis melayani kode populer dalam < 1 ms dan mengembalikan `302 Found`, sementara event klik dikirim ke Kafka di latar belakang.',
        keyIdea: 'Pakai 302 jika butuh analitik klik; pakai 301 jika ingin browser men-cache dan melewati server Anda.',
      },
    },
  },
};
