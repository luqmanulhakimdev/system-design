import type { Language } from '../i18n/ui';

export interface PracticeQuestion {
  id: string;
  topic: Record<Language, string>;
  scenario: Record<Language, string>;
  options: Record<Language, string[]>;
  correctIndex: number;
  explanation: Record<Language, string>;
  realWorldRef: Record<Language, string>;
}

export const PRACTICE_QUESTIONS: PracticeQuestion[] = [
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
  {
    id: 'q5',
    topic: { en: '01. Core Foundations & Networking', id: '01. Fondasi Inti & Jaringan' },
    scenario: {
      en: 'During a network partition between two data centers, your banking ledger must NEVER allow two users to spend the same balance twice—even if it means rejecting writes temporarily. Which CAP choice is this?',
      id: 'Saat koneksi antar-datacenter terputus (partition), buku besar perbankan Anda TIDAK BOLEH membiarkan saldo yang sama dipakai dua kali—meski harus menolak transaksi sementara. Pilihan CAP mana yang tepat?',
    },
    options: {
      en: [
        'AP (Availability + Partition Tolerance)',
        'CP (Consistency + Partition Tolerance)',
        'CA (Consistency + Availability without Partition Tolerance)',
      ],
      id: [
        'AP (Availability + Partition Tolerance)',
        'CP (Consistency + Partition Tolerance)',
        'CA (Consistency + Availability tanpa Partition Tolerance)',
      ],
    },
    correctIndex: 1,
    explanation: {
      en: 'In real distributed networks, partitions happen. Banking ledgers choose CP so stale or split nodes stop accepting conflicting writes until quorum is restored.',
      id: 'Di jaringan terdistribusi nyata, partisi pasti terjadi. Buku besar bank memilih CP agar node yang terisolasi berhenti menerima tulisan yang berisiko bentrok.',
    },
    realWorldRef: {
      en: 'Google Spanner and etcd use consensus quorums (Paxos/Raft) to guarantee CP consistency.',
      id: 'Google Spanner dan etcd memakai kuorum konsensus (Paxos/Raft) untuk menjamin konsistensi CP.',
    },
  },
  {
    id: 'q6',
    topic: { en: '01. Core Foundations & Networking', id: '01. Fondasi Inti & Jaringan' },
    scenario: {
      en: 'Two concurrent checkout requests read `stock = 1` at the same time, both pass the check, and both sell the last item. What hazard occurred and how do you fix it?',
      id: 'Dua request checkout bersamaan membaca `stok = 1` di detik yang sama, keduanya lolos pengecekan, lalu menjual barang terakhir dua kali. Masalah apa ini dan bagaimana memperbaikinya?',
    },
    options: {
      en: [
        'Deadlock — fix by disabling database indexes',
        'Race Condition — fix with an atomic conditional update (`WHERE stock >= 1`)',
        'Starvation — fix by increasing server RAM',
      ],
      id: [
        'Deadlock — perbaiki dengan menghapus index database',
        'Race Condition — perbaiki dengan update atomik bersyarat (`WHERE stock >= 1`)',
        'Starvation — perbaiki dengan menambah RAM server',
      ],
    },
    correctIndex: 1,
    explanation: {
      en: 'Reading and writing in separate steps creates a Race Condition (Lost Update). An atomic conditional `UPDATE ... WHERE stock >= 1` lets the database serialize the check and decrement in one step.',
      id: 'Membaca lalu menulis secara terpisah memicu Race Condition. Query atomik `UPDATE ... WHERE stock >= 1` memastikan cek dan pengurangan stok terjadi dalam satu langkah aman.',
    },
    realWorldRef: {
      en: 'E-commerce flash-sale engines rely on atomic SQL updates or Redis Lua scripts to prevent overselling.',
      id: 'Sistem flash-sale e-commerce memakai update SQL atomik atau script Lua Redis agar stok tidak pernah minus.',
    },
  },
  {
    id: 'q7',
    topic: { en: '01. Core Foundations & Networking', id: '01. Fondasi Inti & Jaringan' },
    scenario: {
      en: 'Wallet transfer A -> B locks Account A then waits for Account B, while B -> A locks Account B then waits for Account A. Both transactions freeze forever. How do you prevent this Deadlock?',
      id: 'Transfer dompet A -> B mengunci Akun A lalu menunggu Akun B, sementara B -> A mengunci Akun B lalu menunggu Akun A. Keduanya membeku selamanya. Bagaimana mencegah Deadlock ini?',
    },
    options: {
      en: [
        'Always acquire locks in a deterministic global order (e.g. lowest account ID first)',
        'Remove all database transactions and locks completely',
        'Retry the frozen query every 1 millisecond',
      ],
      id: [
        'Selalu ambil kunci dalam urutan global yang konsisten (misal ID terkecil lebih dulu)',
        'Hapus seluruh transaksi dan penguncian database',
        'Ulangi query yang membeku setiap 1 milidetik',
      ],
    },
    correctIndex: 0,
    explanation: {
      en: 'Deadlocks require a circular wait. Sorting lock keys (e.g., always lock min(A, B) before max(A, B)) breaks the cycle completely.',
      id: 'Deadlock terjadi karena saling tunggu melingkar. Mengurutkan ID sebelum mengunci (selalu kunci ID terkecil dulu) memutus siklus melingkar tersebut.',
    },
    realWorldRef: {
      en: 'Payment ledgers sort account IDs before `SELECT FOR UPDATE` to eliminate transfer deadlocks.',
      id: 'Sistem ledger pembayaran mengurutkan ID akun sebelum `SELECT FOR UPDATE` untuk mencegah deadlock transfer.',
    },
  },
  {
    id: 'q8',
    topic: { en: '01. Core Foundations & Networking', id: '01. Fondasi Inti & Jaringan' },
    scenario: {
      en: 'Your Node.js API server is fast on database queries, but one endpoint runs heavy synchronous image compression on the main thread, freezing all other users. Why?',
      id: 'Server API Node.js Anda cepat saat query database, tetapi satu endpoint menjalankan kompresi gambar berat secara sinkron di thread utama sehingga semua pengguna lain ikut macet. Mengapa?',
    },
    options: {
      en: [
        'The single-threaded Event Loop handles I/O concurrency well, but CPU-bound work blocks it — offload to Worker Threads',
        'DNS lookups are slowing down the database',
        'HTTP/2 requires two separate ports for images',
      ],
      id: [
        'Event Loop tunggal unggul untuk I/O concurrency, tetapi kerja berat CPU memblokirnya — pindahkan ke Worker Threads',
        'DNS lookup memperlambat koneksi database',
        'HTTP/2 mewajibkan dua port terpisah untuk gambar',
      ],
    },
    correctIndex: 0,
    explanation: {
      en: 'Single-core Concurrency interleaves I/O waits, not heavy CPU math. CPU-bound tasks need true Parallelism across Worker Threads or a separate worker queue.',
      id: 'Concurrency satu thread hanya menyelingi waktu tunggu I/O, bukan hitungan CPU berat. Tugas CPU-bound butuh Parallelism di Worker Threads atau antrean worker terpisah.',
    },
    realWorldRef: {
      en: 'High-scale Node.js services offload image/PDF processing to Worker Threads or background Go/Rust workers.',
      id: 'Layanan Node.js skala besar memindahkan olah gambar/PDF ke Worker Threads atau worker latar belakang.',
    },
  },
  {
    id: 'q9',
    topic: { en: '02. Scalability & Edge Caching', id: '02. Skalabilitas & Edge Caching' },
    scenario: {
      en: 'When you deploy auto-scaling behind a Load Balancer, users randomly get logged out whenever their next request lands on a newly launched server. What is wrong?',
      id: 'Saat Anda mengaktifkan auto-scaling di belakang Load Balancer, pengguna tiba-tiba logout acak setiap kali request berikutnya masuk ke server baru. Apa penyebabnya?',
    },
    options: {
      en: [
        'Session data is stored in local server RAM instead of a shared external store like Redis',
        'The CDN is caching POST login requests',
        'The database needs a B-Tree index on passwords',
      ],
      id: [
        'Data sesi disimpan di RAM lokal server alih-alih penyimpanan bersama seperti Redis',
        'CDN menyimpan cache untuk request POST login',
        'Database butuh index B-Tree pada kolom password',
      ],
    },
    correctIndex: 0,
    explanation: {
      en: 'Auto-scaling requires Stateless Services: move session state out of local server memory into Redis so any server instance can serve any user.',
      id: 'Auto-scaling mewajibkan Stateless Service: pindahkan data sesi keluar dari memori lokal server ke Redis agar server mana pun bisa melayani pengguna.',
    },
    realWorldRef: {
      en: 'Cloud-native apps externalize sessions to Redis and uploads to S3 for zero-downtime scaling.',
      id: 'Aplikasi cloud-native memisahkan sesi ke Redis dan file ke S3 agar bisa di-scale tanpa downtime.',
    },
  },
  {
    id: 'q10',
    topic: { en: '03. Storage & Data Engines', id: '03. Mesin Data & Penyimpanan' },
    scenario: {
      en: 'Your `orders` table has 80 million rows. Queries filtering by `customer_id` take 4.5 seconds and spike database CPU to 100%. What is the first fix?',
      id: 'Tabel `orders` Anda memiliki 80 juta baris. Query pencarian berdasarkan `customer_id` memakan waktu 4,5 detik dan membuat CPU database 100%. Apa perbaikan pertamanya?',
    },
    options: {
      en: [
        'Add a B-Tree database index on `customer_id` to replace the Full Table Scan',
        'Convert the entire SQL database to flat JSON files',
        'Disable connection pooling on the backend',
      ],
      id: [
        'Tambahkan index B-Tree pada kolom `customer_id` agar tidak terjadi Full Table Scan',
        'Ubah seluruh database SQL menjadi file JSON biasa',
        'Matikan connection pooling di backend',
      ],
    },
    correctIndex: 0,
    explanation: {
      en: 'Without an index, the database scans all 80M rows sequentially. A B-Tree index lets it jump straight to matching rows in a few milliseconds.',
      id: 'Tanpa index, database memindai seluruh 80 juta baris satu per satu. Index B-Tree memungkinkan pencarian langsung ke baris target dalam hitungan milidetik.',
    },
    realWorldRef: {
      en: 'PostgreSQL and MySQL use B+Tree indexes by default for fast equality and range lookups.',
      id: 'PostgreSQL dan MySQL memakai index B+Tree secara default untuk pencarian cepat.',
    },
  },
  {
    id: 'q11',
    topic: { en: '03. Storage & Data Engines', id: '03. Mesin Data & Penyimpanan' },
    scenario: {
      en: 'Your feed endpoint uses `OFFSET 50000 LIMIT 20` and gets slower the deeper users scroll, plus shows duplicate posts when new posts arrive. What should replace it?',
      id: 'Endpoint feed Anda memakai `OFFSET 50000 LIMIT 20` dan makin lambat saat user scroll jauh ke bawah, serta memunculkan postingan ganda saat ada data baru. Apa penggantinya?',
    },
    options: {
      en: [
        'Cursor (Keyset) Pagination using `(created_at, id)` as an indexed bookmark',
        'Increasing OFFSET page size to 5,000 rows',
        'Removing ORDER BY from the SQL query',
      ],
      id: [
        'Cursor (Keyset) Pagination menggunakan `(created_at, id)` sebagai penanda terindeks',
        'Memperbesar ukuran halaman OFFSET menjadi 5.000 baris',
        'Menghapus ORDER BY dari query SQL',
      ],
    },
    correctIndex: 0,
    explanation: {
      en: 'Offset scans and discards 50,000 rows every time. Cursor pagination jumps directly to the bookmark row in constant O(log N) time with no duplicates.',
      id: 'Offset tetap menghitung lalu membuang 50.000 baris setiap kali. Cursor pagination langsung melompat ke baris penanda dengan cepat tanpa duplikasi.',
    },
    realWorldRef: {
      en: 'Slack, Twitter/X, and Stripe APIs use cursor-based pagination for infinite feeds and event lists.',
      id: 'Slack, Twitter/X, dan Stripe API memakai cursor-based pagination untuk daftar feed dan transaksi.',
    },
  },
  {
    id: 'q12',
    topic: { en: '03. Storage & Data Engines', id: '03. Mesin Data & Penyimpanan' },
    scenario: {
      en: 'Your analytics dashboard runs heavy read queries that slow down live checkout writes on your primary Postgres database. How do you isolate the read load?',
      id: 'Dashboard analitik menjalankan query baca berat yang memperlambat proses tulis checkout di database Postgres utama. Bagaimana memisahkan beban baca tersebut?',
    },
    options: {
      en: [
        'Route reporting and heavy read queries to a Read Replica',
        'Delete historical order records every hour',
        'Run analytics queries inside browser localStorage',
      ],
      id: [
        'Arahkan query laporan dan baca berat ke Read Replica',
        'Hapus catatan pesanan lama setiap jam',
        'Jalankan query analitik di dalam localStorage browser',
      ],
    },
    correctIndex: 0,
    explanation: {
      en: 'Primary-Replica replication keeps writes isolated on the Primary while offloading heavy `SELECT` traffic to one or more Read Replicas.',
      id: 'Replikasi Primary-Replica menjaga operasi tulis tetap lancar di Primary sementara beban baca berat dialihkan ke Read Replica.',
    },
    realWorldRef: {
      en: 'High-traffic SaaS apps route BI dashboards and search reads to dedicated read replicas.',
      id: 'Aplikasi SaaS trafik tinggi mengarahkan dashboard BI dan query baca ke read replica khusus.',
    },
  },
  {
    id: 'q13',
    topic: { en: '04. Protocols & Messaging', id: '04. Protokol & Messaging' },
    scenario: {
      en: 'Your mobile app currently makes 7 separate HTTP calls over 4G just to render the home screen, causing 600ms+ startup delays. What pattern solves this?',
      id: 'Aplikasi mobile Anda saat ini mengirim 7 panggilan HTTP terpisah lewat jaringan 4G hanya untuk membuka halaman utama, membuat loading >600ms. Pola apa yang mengatasinya?',
    },
    options: {
      en: [
        'Introduce a Single API / BFF that takes 1 client request and fans out in parallel inside the datacenter',
        'Force the mobile app to open 7 WebSocket connections instead',
        'Move all microservices onto the user’s phone',
      ],
      id: [
        'Gunakan Single API / BFF yang menerima 1 request klien lalu memanggil layanan internal secara paralel di datacenter',
        'Paksa aplikasi mobile membuka 7 koneksi WebSocket sekaligus',
        'Pindahkan seluruh microservice ke dalam HP pengguna',
      ],
    },
    correctIndex: 0,
    explanation: {
      en: 'A Single API / Backend-for-Frontend moves orchestration from slow cellular networks into a fast <2ms datacenter hop and returns one tailored payload.',
      id: 'Single API / BFF memindahkan koordinasi panggilan dari jaringan seluler yang lambat ke jaringan internal datacenter yang cepat dan mengembalikan 1 payload rapi.',
    },
    realWorldRef: {
      en: 'Netflix and SoundCloud use device-tailored BFFs to power TV and mobile screens in one request.',
      id: 'Netflix dan SoundCloud memakai BFF khusus perangkat untuk memuat layar TV dan mobile dalam satu request.',
    },
  },
  {
    id: 'q14',
    topic: { en: '04. Protocols & Messaging', id: '04. Protokol & Messaging' },
    scenario: {
      en: 'When a user places an order, your server takes 4 seconds because it waits synchronously to generate a PDF invoice and send 3 emails. How do you make checkout respond in <150ms?',
      id: 'Saat user membuat pesanan, server butuh 4 detik karena menunggu sinkron untuk membuat PDF invoice dan mengirim 3 email. Bagaimana agar checkout merespons <150ms?',
    },
    options: {
      en: [
        'Save the order, push a job onto a Message Queue, and let background workers generate PDFs/emails asynchronously',
        'Ask the user to keep refreshing the page every second',
        'Increase the browser HTTP timeout to 60 seconds',
      ],
      id: [
        'Simpan pesanan, kirim tugas ke Message Queue, dan biarkan worker memproses PDF/email secara asinkron',
        'Minta pengguna me-refresh halaman setiap detik',
        'Perbesar timeout HTTP browser menjadi 60 detik',
      ],
    },
    correctIndex: 0,
    explanation: {
      en: 'Decoupling slow non-critical side effects via a Message Queue returns an instant confirmation to the user while workers absorb spikes steadily.',
      id: 'Memisahkan proses lambat melalui Message Queue membuat respons ke pengguna instan sementara worker memproses antrean dengan stabil.',
    },
    realWorldRef: {
      en: 'E-commerce checkouts enqueue invoice, email, and analytics jobs to RabbitMQ/SQS immediately after payment.',
      id: 'Sistem checkout e-commerce langsung mengirim tugas invoice, email, dan analitik ke RabbitMQ/SQS setelah bayar.',
    },
  },
  {
    id: 'q15',
    topic: { en: '05. Resilience & Fault Tolerance', id: '05. Reliabilitas & Ketahanan' },
    scenario: {
      en: 'A user taps "Pay Now" twice because their subway Wi-Fi flickered. Without protection, their credit card gets charged twice. What pattern prevents double charges?',
      id: 'Pengguna menekan tombol "Bayar Sekarang" dua kali karena sinyal Wi-Fi putus-nyambung. Tanpa pengaman, kartu kreditnya terpotong dua kali. Pola apa yang mencegah tagihan ganda?',
    },
    options: {
      en: [
        'Idempotency Key sent in the request header and stored atomically with the first payment result',
        'Disabling HTTPS on the payment endpoint',
        'Using HTTP GET instead of POST for payments',
      ],
      id: [
        'Idempotency Key yang dikirim di header request dan disimpan atomik bersama hasil pembayaran pertama',
        'Mematikan HTTPS pada endpoint pembayaran',
        'Memakai HTTP GET alih-alih POST untuk pembayaran',
      ],
    },
    correctIndex: 0,
    explanation: {
      en: 'An Idempotency Key lets the server recognize a retried payment request and return the cached first outcome instead of charging the card again.',
      id: 'Idempotency Key membuat server mengenali retry pembayaran dan langsung mengembalikan hasil pertama tanpa memotong saldo lagi.',
    },
    realWorldRef: {
      en: 'Stripe and Adyen require `Idempotency-Key` headers on payment creation APIs.',
      id: 'Stripe dan Adyen mewajibkan header `Idempotency-Key` pada API pembuatan pembayaran.',
    },
  },
  {
    id: 'q16',
    topic: { en: '05. Resilience & Fault Tolerance', id: '05. Reliabilitas & Ketahanan' },
    scenario: {
      en: 'One malformed "poison pill" message in your queue crashes your worker every time it is read, blocking 10,000 healthy jobs behind it. What should you configure?',
      id: 'Satu pesan rusak ("poison pill") di antrean terus membuat worker crash setiap kali dibaca, sehingga 10.000 tugas sehat di belakangnya ikut macet. Apa yang harus dipasang?',
    },
    options: {
      en: [
        'A Dead-Letter Queue (DLQ) after maxReceiveCount retries so broken messages are isolated',
        'Infinite immediate retries on the main queue',
        'Deleting the entire queue whenever any error happens',
      ],
      id: [
        'Dead-Letter Queue (DLQ) setelah batas percobaan maksimal agar pesan rusak dipisahkan otomatis',
        'Retry langsung tanpa batas di antrean utama',
        'Menghapus seluruh antrean setiap kali ada satu error',
      ],
    },
    correctIndex: 0,
    explanation: {
      en: 'A DLQ automatically quarantines messages that fail N times so healthy messages keep flowing and engineers can inspect the bad payload safely.',
      id: 'DLQ otomatis mengkarantina pesan yang gagal N kali agar tugas lain tetap jalan dan tim bisa memeriksa pesan rusak tersebut.',
    },
    realWorldRef: {
      en: 'AWS SQS, RabbitMQ, and Kafka consumer pipelines route poison messages to DLQs with alerts.',
      id: 'Pipeline AWS SQS, RabbitMQ, dan Kafka memindahkan pesan bermasalah ke DLQ lengkap dengan alert.',
    },
  },
  {
    id: 'q17',
    topic: { en: '06. Distributed Architecture', id: '06. Arsitektur Terdistribusi' },
    scenario: {
      en: 'You split your cache across 4 Redis nodes using `hash(key) % 4`. When you add a 5th node, 80% of cached keys miss at once and crash your DB. What fixes this?',
      id: 'Anda membagi cache ke 4 node Redis memakai `hash(key) % 4`. Saat menambah node ke-5, 80% cache mendadak miss bersamaan dan menjatuhkan DB. Apa solusinya?',
    },
    options: {
      en: [
        'Consistent Hashing (Hash Ring with virtual nodes) so only ~1/N keys move on scale-out',
        'Disabling Redis persistence',
        'Hardcoding all keys onto Node 1',
      ],
      id: [
        'Consistent Hashing (Hash Ring dengan virtual node) agar hanya ~1/N kunci yang berpindah saat tambah node',
        'Mematikan persistensi Redis',
        'Menaruh seluruh kunci hanya di Node 1',
      ],
    },
    correctIndex: 0,
    explanation: {
      en: 'Consistent Hashing places servers and keys on a ring so adding or removing a node only remaps keys owned by that slice (~1/N).',
      id: 'Consistent Hashing menyusun server dan kunci di lingkaran hash sehingga menambah node hanya menggeser sebagian kecil kunci (~1/N).',
    },
    realWorldRef: {
      en: 'Amazon Dynamo, Cassandra, and Memcached clients use consistent hashing with virtual nodes.',
      id: 'Amazon Dynamo, Cassandra, dan klien Memcached memakai consistent hashing dengan virtual node.',
    },
  },
  {
    id: 'q18',
    topic: { en: '07. Identity, State & Security', id: '07. Identitas, State & Keamanan' },
    scenario: {
      en: 'Your web app stores the user’s JWT auth token in `localStorage`. A third-party analytics script gets compromised (XSS) and reads all tokens. How do you harden session storage?',
      id: 'Aplikasi web Anda menyimpan token login JWT di `localStorage`. Suatu hari skrip analitik pihak ketiga disusupi (XSS) dan mencuri semua token. Bagaimana cara mengamankannya?',
    },
    options: {
      en: [
        'Store the session token in an `HttpOnly; Secure; SameSite=Lax` Cookie so JavaScript cannot read it',
        'Encode the JWT in Base64 twice inside localStorage',
        'Store the token in URL query parameters',
      ],
      id: [
        'Simpan token sesi di Cookie `HttpOnly; Secure; SameSite=Lax` agar tidak bisa dibaca JavaScript',
        'Encode JWT dua kali dengan Base64 di dalam localStorage',
        'Taruh token di parameter URL',
      ],
    },
    correctIndex: 0,
    explanation: {
      en: '`HttpOnly` blocks `document.cookie` access from JavaScript completely, stopping XSS scripts from exfiltrating the session token.',
      id: 'Flag `HttpOnly` memblokir akses JavaScript ke `document.cookie`, sehingga skrip XSS tidak dapat mencuri token sesi.',
    },
    realWorldRef: {
      en: 'GitHub and banking portals use `__Host-` prefixed `HttpOnly; Secure; SameSite=Lax` cookies.',
      id: 'GitHub dan portal perbankan memakai cookie berawalan `__Host-` dengan `HttpOnly; Secure; SameSite=Lax`.',
    },
  },
  {
    id: 'q19',
    topic: { en: '07. Identity, State & Security', id: '07. Identitas, State & Keamanan' },
    scenario: {
      en: 'An attacker changes `/api/invoices/1042` to `/api/invoices/1043` in their browser and successfully downloads another customer’s invoice. Which security layer was missing?',
      id: 'Penyerang mengubah `/api/invoices/1042` menjadi `/api/invoices/1043` di browser dan berhasil mengunduh tagihan pelanggan lain. Lapisan keamanan apa yang terlewat?',
    },
    options: {
      en: [
        'Server-side Authorization (ownership/RBAC check) — authentication alone is not enough',
        'Browser-side CSS hiding of the invoice button',
        'Gzip compression on API responses',
      ],
      id: [
        'Authorization (cek kepemilikan data / RBAC) di sisi server — login/Authentication saja tidak cukup',
        'Menyembunyikan tombol tagihan dengan CSS di browser',
        'Kompresi Gzip pada respons API',
      ],
    },
    correctIndex: 0,
    explanation: {
      en: 'This is an IDOR (Insecure Direct Object Reference) flaw. Every endpoint must verify on the server that `invoice.ownerId === currentUser.id`.',
      id: 'Ini adalah celah IDOR. Setiap endpoint wajib memverifikasi di server bahwa `invoice.ownerId === currentUser.id`.',
    },
    realWorldRef: {
      en: 'OWASP API Security #1 (BOLA) is prevented by strict server-side object-level authorization checks.',
      id: 'OWASP API Security #1 (BOLA) dicegah dengan pengecekan otorisasi tingkat objek di sisi server.',
    },
  },
  {
    id: 'q20',
    topic: { en: '08. Observability & SRE', id: '08. Observabilitas & SRE' },
    scenario: {
      en: 'A checkout request passes through 6 microservices and takes 3.2 seconds, but every service’s own logs look fine in isolation. What lets you pinpoint the exact slow hop?',
      id: 'Satu request checkout melewati 6 microservice dan memakan waktu 3,2 detik, tetapi log tiap layanan terlihat biasa saja secara terpisah. Apa yang bisa menunjukkan titik lambatnya?',
    },
    options: {
      en: [
        'Distributed Tracing with a shared Correlation / `trace_id` propagated across all 6 services',
        'Restarting all 6 services every night',
        'Removing timestamps from log files',
      ],
      id: [
        'Distributed Tracing dengan `trace_id` / Correlation ID bersama yang diteruskan ke seluruh 6 layanan',
        'Me-restart ke-6 layanan setiap malam',
        'Menghapus timestamp dari file log',
      ],
    },
    correctIndex: 0,
    explanation: {
      en: 'Distributed Tracing stitches Spans from all 6 services under one `trace_id`, immediately showing which downstream call or SQL query took 2.9s.',
      id: 'Distributed Tracing menyatukan Span dari ke-6 layanan dalam satu `trace_id`, sehingga langsung terlihat panggilan mana yang makan waktu 2,9 detik.',
    },
    realWorldRef: {
      en: 'OpenTelemetry + Jaeger/Tempo trace requests end-to-end across microservice meshes.',
      id: 'OpenTelemetry bersama Jaeger/Tempo melacak request ujung-ke-ujung di arsitektur microservice.',
    },
  },
  {
    id: 'q21',
    topic: { en: '09. Delivery & Infrastructure', id: '09. Delivery & Infrastruktur' },
    scenario: {
      en: 'You want to release a risky payment-engine refactor to production while limiting blast radius if a hidden bug slips past tests. Which deployment strategy fits best?',
      id: 'Anda ingin merilis perombakan mesin pembayaran yang berisiko ke produksi sambil membatasi dampak jika ada bug tersembunyi. Strategi rilis mana yang paling tepat?',
    },
    options: {
      en: [
        'Canary Deployment (1% -> 5% -> 25% -> 100%) with automated SLO error-rate rollback',
        'Big-bang deploy to 100% of servers during peak traffic',
        'SSH into production servers and edit files live',
      ],
      id: [
        'Canary Deployment (1% -> 5% -> 25% -> 100%) dengan rollback otomatis saat error naik',
        'Deploy serentak ke 100% server saat jam sibuk',
        'SSH ke server produksi dan edit file langsung',
      ],
    },
    correctIndex: 0,
    explanation: {
      en: 'Canary releases expose only a tiny fraction of traffic (e.g., 1–5%) first, allowing instant rollback before most users ever notice.',
      id: 'Canary merilis versi baru ke sebagian kecil trafik (misal 1–5%) dulu, sehingga bisa langsung di-rollback sebelum berdampak luas.',
    },
    realWorldRef: {
      en: 'Google, Meta, and Argo Rollouts shift traffic gradually with automated metric gates.',
      id: 'Google, Meta, dan Argo Rollouts menggeser trafik bertahap dengan gerbang metrik otomatis.',
    },
  },
  {
    id: 'q22',
    topic: { en: '10. End-to-End Case Studies', id: '10. Studi Kasus Sistem Utuh' },
    scenario: {
      en: 'A merchant sells a Rp100,000 item via your Payment Platform, and the Payment Gateway + Acquirer charge a 2.9% fee before next-day payout. What are that fee and payout called?',
      id: 'Seorang merchant menjual produk Rp100.000 lewat Payment Platform Anda, lalu Payment Gateway + Acquirer memotong biaya 2,9% sebelum mencairkan dana bersih keesokan harinya. Apa istilah biaya dan pencairan tersebut?',
    },
    options: {
      en: [
        'MDR (Merchant Discount Rate) and T+1 Settlement',
        'Chargeback and Open Amount',
        'KYC and Negative Confirmation',
      ],
      id: [
        'MDR (Merchant Discount Rate) dan Settlement T+1',
        'Chargeback dan Open Amount',
        'KYC dan Negative Confirmation',
      ],
    },
    correctIndex: 0,
    explanation: {
      en: 'MDR is the per-transaction processing fee (2.9%), and Settlement (T+1) is the scheduled transfer of net proceeds (Rp97,100) to the merchant bank account.',
      id: 'MDR adalah potongan biaya per transaksi (2,9%), sedangkan Settlement (T+1) adalah pencairan dana bersih (Rp97.100) ke rekening merchant.',
    },
    realWorldRef: {
      en: 'Stripe, Midtrans, and Xendit deduct MDR and settle net payouts on T+1/T+2 schedules.',
      id: 'Stripe, Midtrans, dan Xendit memotong MDR lalu mencairkan dana bersih pada jadwal T+1/T+2.',
    },
  },
  {
    id: 'q23',
    topic: { en: '01. Core Foundations & Networking', id: '01. Fondasi Inti & Jaringan' },
    scenario: {
      en: 'High-priority VIP checkout jobs keep flooding your worker pool, so low-priority nightly invoice reports sit in the queue for hours and never run. What concurrency hazard is this and how do you fix it?',
      id: 'Tugas checkout VIP prioritas tinggi terus membanjiri worker pool, sehingga tugas laporan invoice prioritas rendah mengantre berjam-jam dan tidak pernah jalan. Masalah apa ini dan bagaimana memperbaikinya?',
    },
    options: {
      en: [
        'Starvation — fix with fair scheduling, reserved worker quotas, or priority aging',
        'Caching Stampede — fix by lowering Redis TTL to 1 second',
        'Split-Brain — fix by removing TLS certificates',
      ],
      id: [
        'Starvation — perbaiki dengan penjadwalan adil, kuota worker khusus, atau priority aging',
        'Cache Stampede — perbaiki dengan menurunkan TTL Redis jadi 1 detik',
        'Split-Brain — perbaiki dengan menghapus sertifikat TLS',
      ],
    },
    correctIndex: 0,
    explanation: {
      en: 'Starvation happens when low-priority tasks are perpetually bypassed by higher-priority traffic. Dedicated worker quotas or aging ensure every queued job eventually runs.',
      id: 'Starvation terjadi saat tugas prioritas rendah terus dilewati oleh antrean prioritas tinggi. Kuota worker terpisah atau priority aging menjamin semua tugas tetap kebagian giliran.',
    },
    realWorldRef: {
      en: 'Kubernetes PriorityClasses and Sidekiq weighted queues isolate critical queues while reserving capacity for background jobs.',
      id: 'Kubernetes PriorityClass dan antrean berbobot memisahkan tugas kritis sambil menyisakan kuota untuk background job.',
    },
  },
  {
    id: 'q24',
    topic: { en: '03. Storage & Data Engines', id: '03. Mesin Data & Penyimpanan' },
    scenario: {
      en: 'Your single PostgreSQL primary has hit its maximum 64-core CPU and NVMe disk limit due to massive write volume from 50 million users. Read replicas no longer help writes. What scales write throughput?',
      id: 'Satu server PostgreSQL primary Anda sudah mentok batas 64-core CPU dan disk NVMe akibat volume tulis masif dari 50 juta pengguna. Read replica tidak membantu operasi tulis. Apa solusinya?',
    },
    options: {
      en: [
        'Horizontal Database Sharding (partitioning rows across independent database servers by Shard Key)',
        'Adding 10 more Read Replicas',
        'Converting all timestamps to strings',
      ],
      id: [
        'Database Sharding horizontal (membagi baris data ke banyak server database mandiri berdasarkan Shard Key)',
        'Menambah 10 Read Replica lagi',
        'Mengubah seluruh timestamp menjadi teks',
      ],
    },
    correctIndex: 0,
    explanation: {
      en: 'Read replicas only scale reads. Sharding splits writes and storage across multiple independent primary nodes so write capacity scales linearly.',
      id: 'Read replica hanya membantu baca. Sharding membagi beban tulis dan penyimpanan ke banyak server independen agar kapasitas tulis bisa diskalakan.',
    },
    realWorldRef: {
      en: 'Shopify pods and Discord ScyllaDB/Postgres shards isolate tenants across hundreds of database shards.',
      id: 'Pod Shopify dan shard database Discord memisahkan data ke ratusan shard independen.',
    },
  },
  {
    id: 'q25',
    topic: { en: '04. Protocols & Messaging', id: '04. Protokol & Messaging' },
    scenario: {
      en: 'You are building a live collaborative whiteboard and chat where updates must appear on other users’ screens in <50ms without polling HTTP every second. Which protocol should you use?',
      id: 'Anda membangun papan tulis kolaboratif dan chat real-time di mana perubahan harus langsung muncul di layar pengguna lain dalam <50ms tanpa polling HTTP tiap detik. Protokol mana yang tepat?',
    },
    options: {
      en: [
        'WebSocket (persistent full-duplex connection backed by Redis Pub/Sub across gateway servers)',
        'HTTP Short Polling every 5 seconds with 301 redirects',
        'Batch CSV email exports every night',
      ],
      id: [
        'WebSocket (koneksi dua arah persisten dengan Redis Pub/Sub di antara server gateway)',
        'HTTP Short Polling tiap 5 detik dengan redirect 301',
        'Ekspor file CSV via email setiap malam',
      ],
    },
    correctIndex: 0,
    explanation: {
      en: 'WebSocket keeps a persistent bidirectional TCP channel open so servers can push updates instantaneously, using a Redis/NATS backplane to broadcast across server instances.',
      id: 'WebSocket menjaga koneksi dua arah tetap terbuka agar server bisa mendorong pembaruan seketika, dibantu Redis Pub/Sub untuk menyebarkan pesan antar-server.',
    },
    realWorldRef: {
      en: 'Slack, Figma, and Discord maintain millions of concurrent WebSocket connections behind stateful gateways.',
      id: 'Slack, Figma, dan Discord menjaga jutaan koneksi WebSocket bersamaan di balik gateway terdistribusi.',
    },
  },
];
