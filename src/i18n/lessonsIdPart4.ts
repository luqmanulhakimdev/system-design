import type { LessonTranslation } from './types';

export const LESSONS_ID_PART4: Record<string, LessonTranslation> = {
  monitoring: {
    title: 'Monitoring',
    subtitle: 'Memantau indikator kesehatan yang sudah diketahui, uptime SLA, dan ambang batas untuk mendeteksi saat sistem rusak.',
    learningObjectives: [
      'Memantau "known unknowns" (CPU, RAM, HTTP 5xx, uptime)',
      'Black-box vs White-box monitoring',
      'Perbedaan mendasar Monitoring vs Observability',
    ],
    explanation:
      'Monitoring adalah praktik mengumpulkan dan memeriksa metrik serta health check yang telah ditentukan sebelumnya untuk memastikan sistem berjalan di dalam ambang batas normal (known unknowns), seperti saturasi CPU, kapasitas disk, atau rasio error HTTP 5xx.\n\nBayangkan Monitoring seperti panel indikator di dashboard mobil: jarum kecepatan, indikator bensin, dan lampu "Check Engine" memberi tahu Anda *bahwa* ada hal yang sudah Anda antisipasi sedang bermasalah (bensin habis atau mesin panas) — meski belum tentu menjelaskan kabel kecil mana yang putus.',
    coreMechanics: [
      'Black-Box Monitoring: Mengecek sistem dari luar (ping uptime HTTP, bot checkout sintetis) tanpa melihat kondisi internal.',
      'White-Box Monitoring: Membaca telemetri internal aplikasi (pemakaian pool DB, kedalaman antrean, GC pause).',
    ],
    whenToUse: [
      'Wajib dipasang sejak hari pertama untuk memantau uptime, masa berlaku SSL, kapasitas disk, dan error 5xx.',
    ],
    whenToAvoid: [
      'Jangan hanya mengandalkan dashboard Monitoring untuk mencari akar masalah bug aneh di microservices — untuk itu butuh Observability.',
    ],
    tradeoffs: [
      {
        aspect: 'Kesederhanaan vs Kedalaman',
        pros: 'Ringan, murah, dan langsung memberi tahu saat situs tumbang.',
        cons: 'Tidak bisa menjelaskan kegagalan baru ("unknown unknowns") yang hanya menimpa sebagian kecil pengguna.',
      },
    ],
    problem:
      'Metrik server internal terlihat hijau semua, padahal record DNS yang rusak membuat pengguna di Eropa gagal membuka halaman login.',
    solution:
      'Monitor sintetis black-box menjalankan pengecekan browser nyata dari 5 benua setiap 30 detik.',
    outcome:
      'Mendeteksi gangguan DNS/CDN eksternal seketika sebelum pelanggan melapor.',
    steps: {
      'mon-1': {
        shortLabel: 'Health Check',
        title: 'Mengawasi ambang batas kesehatan yang sudah ditentukan',
        description:
          'Monitoring rutin mengecek `/healthz`, CPU %, disk, dan error 5xx lalu menampilkannya di dashboard status hijau/merah.',
        keyIdea: 'Monitoring menjawab "Apakah sistem sehat sekarang?" berdasarkan skenario kegagalan yang sudah Anda prediksi.',
      },
    },
  },
  observability: {
    title: 'Observability',
    subtitle: 'Melacak akar masalah "unknown unknowns" yang belum pernah terjadi memakai telemetri berdimensi tinggi.',
    learningObjectives: [
      'Monitoring (Apakah rusak?) vs Observability (Mengapa rusak?)',
      'Slicing high-cardinality (berdasarkan user_id, shard_id, region)',
      'Menggabungkan Logs, Metrics, Traces, dan Correlation ID',
    ],
    explanation:
      'Observability adalah properti sistem yang memungkinkan engineer memahami kondisi internal dan men-debug kegagalan baru yang tidak terduga ("unknown unknowns") hanya dari output eksternal (Metrics, Structured Logs, Distributed Traces) tanpa perlu deploy kode debug baru.\n\nBayangkan Observability seperti pemeriksaan MRI & laboratorium lengkap di rumah sakit: jika Monitoring hanyalah termometer yang bilang "Anda demam", Observability memungkinkan dokter melihat aliran darah, mencari titik sumbatan persisnya, dan menemukan *mengapa* itu terjadi.',
    coreMechanics: [
      'High-Cardinality Context: Sematkan `user_id`, `tenant_id`, `shard_id`, `release_sha`, dan `trace_id` ke event.',
      'Wide Canonical Events: Kirim satu event terstruktur yang kaya konteks per request di tiap service.',
    ],
    whenToUse: [
      'Sangat penting untuk sistem terdistribusi dan microservices di mana bug muncul dari kombinasi unik user, region, dan versi rilis.',
    ],
    whenToAvoid: [
      'Hindari mencetak log teks polos yang berantakan — teks polos sulit di-slice dan diagregasi secara cepat.',
    ],
    tradeoffs: [
      {
        aspect: 'Biaya Telemetri vs Kecepatan Debug',
        pros: 'Memangkas waktu perbaikan insiden (MTTR) dari hitungan jam menjadi menit.',
        cons: 'Mengindeks label berdimensi tinggi butuh penyimpanan lebih besar — atasi dengan tail-based sampling.',
      },
    ],
    problem:
      'Grafik latensi rata-rata tampak normal, padahal pelanggan enterprise di shard database tertentu mengalami timeout 8 detik.',
    solution:
      'Engineer memfilter wide event berdasarkan `customer_tier` dan `db_shard` secara real-time, langsung menemukan shard yang bermasalah.',
    outcome:
      'Menyelesaikan insiden spesifik pelanggan dalam hitungan menit tanpa menebak-nebak.',
    steps: {
      'obs-new-1': {
        shortLabel: 'Slice & Debug',
        title: 'Mengajukan pertanyaan bebas ke sistem produksi',
        description:
          'Monitoring bilang "99,5% sukses". Observability membedah 0,5% yang gagal berdasarkan `tenant_id` dan `shard_id` untuk menemukan bug sebenarnya.',
        keyIdea: 'Monitoring memberi tahu ADA yang rusak; Observability menjawab MENGAPA tanpa deploy ulang.',
      },
    },
  },
  logging: {
    title: 'Logging (Terstruktur & Terpusat)',
    subtitle: 'Mencatat event JSON yang mudah dicari dari ratusan server tanpa membocorkan data rahasia.',
    learningObjectives: [
      'Log teks polos vs Structured JSON logging',
      'Level log (DEBUG, INFO, WARN, ERROR)',
      'Agregasi terpusat (ELK / Grafana Loki) & penyaringan PII',
    ],
    explanation:
      'Logging merekam catatan peristiwa diskrit yang bertanda waktu di dalam aplikasi. Sistem modern menggunakan structured JSON logging ke `stdout` yang dikirim asinkron oleh log agent (FluentBit/Vector) ke mesin pencari terpusat (Grafana Loki, Elasticsearch).\n\nBayangkan Logging seperti kotak hitam (black box) di pesawat: saat penerbangan lancar Anda jarang membukanya, tapi begitu terjadi insiden, Anda membuka rekaman bertanda waktu tersebut untuk melihat setiap tombol yang ditekan sebelum error muncul.',
    coreMechanics: [
      'Structured JSON: `{ "level": "error", "trace_id": "abc", "order_id": 42 }` mudah difilter mesin.',
      'Log Levels: `ERROR` untuk gagal yang butuh tindakan, `WARN` untuk anomali ringan, `INFO` untuk alur utama.',
      'PII Scrubbing: Hapus password, JWT, dan nomor kartu sebelum log keluar dari server.',
    ],
    whenToUse: [
      'Catat setiap error tak terduga beserta stack trace, `correlation_id`, dan konteks bisnis aman (`order_id`).',
    ],
    whenToAvoid: [
      'Jangan pernah mencetak log di dalam loop rapat atau mencatat password/token pengguna ke dalam log!',
    ],
    tradeoffs: [
      {
        aspect: 'Volume Log vs Biaya',
        pros: 'Log detail mempermudah investigasi bug.',
        cons: 'Logging berlebihan di 50rb RPS bisa menghasilkan terabyte data/hari yang sangat mahal.',
      },
    ],
    problem:
      'Mengindeks penuh setiap kata di bergiga-giga log JSON per menit membuat cluster Elasticsearch sangat mahal.',
    solution:
      'Loki hanya mengindeks label metadata kecil (`service`, `env`, `level`) dan mengompres isi log di S3.',
    outcome:
      'Memangkas biaya penyimpanan log hingga 10x sambil tetap cepat dilacak lewat Trace ID.',
    steps: {
      'log-1': {
        shortLabel: 'Log Terpusat',
        title: 'Mengirim log JSON terstruktur ke satu tempat',
        description:
          'Alih-alih SSH ke 20 server, tiap container menulis JSON ke `stdout` lalu dikumpulkan oleh agent ke Loki/ELK.',
        keyIdea: 'Selalu tulis log dalam format JSON dengan `trace_id` dan `level`.',
      },
    },
  },
  metrics: {
    title: 'Metrics (Counter, Gauge, Histogram)',
    subtitle: 'Deret waktu angka ringan yang menggerakkan dashboard real-time dan auto-scaler.',
    learningObjectives: [
      'Perbedaan Counter vs Gauge vs Histogram',
      'Metode RED (Rate, Errors, Duration) & USE',
      'Model Pull (Prometheus) vs Push (StatsD/OTLP)',
    ],
    explanation:
      'Metrics adalah pengukuran numerik yang dicatat berkala (time-series) menggunakan Counter (angka naik terus), Gauge (angka naik-turun saat ini), dan Histogram (pengelompokan distribusi latensi untuk menghitung P50/P95/P99).\n\nBayangkan Metrics seperti jam tangan pintar olahraga (smartwatch): ia tidak menulis cerita harian untuk setiap detak jantung (itu Logging), melainkan mencatat angka ringkas — langkah per menit, detak jantung sekarang, dan rata-rata kecepatan — agar tren 30 hari terlihat sekejap.',
    coreMechanics: [
      'Counter: Selalu bertambah (mis. `http_requests_total`) — pakai `rate()` untuk melihat RPS.',
      'Gauge: Bisa naik dan turun (mis. `active_db_connections`, `queue_depth`).',
      'Histogram: Mengelompokkan latensi ke bucket (`<10ms`, `<50ms`, `<200ms`) agar P99 akurat lintas 100 server.',
    ],
    whenToUse: [
      'Gunakan Metrics untuk dashboard real-time, auto-scaling Kubernetes (HPA), dan alerting SLO.',
    ],
    whenToAvoid: [
      'Jangan pernah memasukkan nilai tak terbatas seperti `user_id` atau `email` sebagai label metrik — itu memicu ledakan kardinalitas!',
    ],
    tradeoffs: [
      {
        aspect: 'Efisiensi vs Detail Per-User',
        pros: 'Ukuran penyimpanan sangat kecil meski pada 100rb+ RPS.',
        cons: 'Angka agregat tidak bisa memberi tahu *user spesifik mana* yang mengalami error.',
      },
    ],
    problem:
      'Alat monitoring tradisional kewalahan melacak container microservices yang hidup dan mati dinamis.',
    solution:
      'SoundCloud membangun Prometheus: database time-series berbasis pull dengan label multi-dimensi dan PromQL.',
    outcome:
      'Menjadi standar industri cloud-native untuk metrik Kubernetes dan microservices.',
    steps: {
      'met-1': {
        shortLabel: 'Time-Series',
        title: 'Merangkum jutaan request menjadi angka ringkas',
        description:
          'Aplikasi menaikkan Counter dan bucket Histogram di memori, lalu Prometheus mengambilnya dari `/metrics` setiap 15 detik.',
        keyIdea: 'Metrics sangat murah disimpan dan cepat digrafikkan selama 30 hari karena berupa angka agregat.',
      },
    },
  },
  'distributed-traces': {
    title: 'Distributed Traces',
    subtitle: 'Melacak perjalanan 1 request melewati 10 microservices untuk menemukan titik yang paling lambat.',
    learningObjectives: [
      'Trace vs Span vs timeline waterfall',
      'Propagasi header W3C traceparent',
      'Head-based vs Tail-based sampling',
    ],
    explanation:
      'Distributed Tracing melacak perjalanan ujung-ke-ujung satu request saat melompat melewati banyak microservices, database, dan antrean. Setiap unit kerja dicatat sebagai Span yang disatukan oleh `trace_id` bersama melalui header W3C `traceparent`.\n\nBayangkan Distributed Tracing seperti riwayat pelacakan paket belanja online: alih-alih cuma tahu "paket telat", Anda bisa melihat *setiap persinggahan* — Dikemas di Gudang (1 jam), Bea Cukai (18 jam!), Kurir Lokal (2 jam) — sehingga langsung ketahuan Bea Cukai yang bikin macet.',
    coreMechanics: [
      'Root Span & Child Spans: Gateway memulai `trace_id`; tiap panggilan RPC/DB di belakangnya membuat child span.',
      'Context Propagation: Teruskan header `traceparent` di HTTP, gRPC, dan header pesan Kafka.',
      'Tail-Based Sampling: Simpan 100% trace yang error/lambat, dan sampling 1% trafik normal.',
    ],
    whenToUse: [
      'Wajib digunakan saat satu aksi pengguna menyentuh 3+ layanan atau antrean asinkron.',
    ],
    whenToAvoid: [
      'Hindari menyimpan 100% trace tanpa sampling di trafik raksasa karena biaya storage akan membengkak.',
    ],
    tradeoffs: [
      {
        aspect: 'Head vs Tail Sampling',
        pros: 'Head sampling (diputuskan di awal) tidak butuh RAM buffer.',
        cons: 'Tail sampling menangkap 100% error langka karena keputusan diambil *setelah* request selesai.',
      },
    ],
    problem:
      'Saat latensi pencarian pengemudi melonjak, engineer tidak tahu layanan mana dari 50 microservices yang melambat.',
    solution:
      'Uber membangun Jaeger untuk mencatat seluruh panggilan RPC, Redis, dan database secara seragam.',
    outcome:
      'Engineer langsung menemukan RPC lambat dan query N+1 dalam satu tampilan waterfall.',
    steps: {
      'dt-1': {
        shortLabel: 'Waterfall',
        title: 'Menemukan bottleneck 1,8 detik di panggilan 10-hop',
        description:
          'Request checkout butuh 2,1 detik. Waterfall trace (`trace_id=9f2a`) langsung memperlihatkan `FraudDB` memakan 1.850 ms (88%)!',
        keyIdea: 'Setiap service wajib meneruskan header `traceparent` agar seluruh span tersambung menjadi satu garis waktu.',
      },
    },
  },
  alerting: {
    title: 'Alerting & Respons Insiden',
    subtitle: 'Membangunkan engineer hanya saat pengguna nyata terdampak — mencegah alert fatigue dengan SLO burn-rate.',
    learningObjectives: [
      'Alert berbasis gejala (SLO) vs penyebab (CPU)',
      'Mencegah kelelahan alert (Alert Fatigue)',
      'Runbook, tingkat keparahan, dan kebijakan eskalasi',
    ],
    explanation:
      'Alerting mengevaluasi aturan telemetri secara terus-menerus dan mengirim notifikasi ke Slack atau PagerDuty saat sistem melanggar atau membakar habis Service Level Objective (SLO) terlalu cepat. Alerting yang baik berfokus pada dampak nyata ke pengguna, bukan lonjakan CPU sesaat.\n\nBayangkan Alerting seperti alarm asap di rumah: jika alarm berbunyi setiap kali Anda menggoreng telur (alert CPU berisik), lama-lama Anda akan mencabut baterainya (Alert Fatigue) dan malah melewatkan kebakaran sungguhan! Alarm yang baik hanya berbunyi nyaring saat pengguna benar-benar dirugikan.',
    coreMechanics: [
      'Symptom-Based Alerting: Bangunkan on-call saat error checkout atau P99 menembus SLO — bukan karena CPU 1 pod naik sebentar.',
      'Burn-Rate Alerts: Mendeteksi gangguan cepat (mis. 2% budget error bulanan habis dalam 1 jam).',
      'Actionable Runbooks: Setiap alert kritis wajib melampirkan tautan panduan diagnosa & rollback.',
    ],
    whenToUse: [
      'Kirim panggilan darurat (PagerDuty) HANYA untuk gangguan nyata yang berdampak ke pengguna atau ancaman kehilangan data.',
    ],
    whenToAvoid: [
      'Jangan kirim alert darurat untuk hal yang tidak bisa ditindaklanjuti — arahkan ke tiket atau channel Slack biasa.',
    ],
    tradeoffs: [
      {
        aspect: 'Sensitivitas vs Alert Fatigue',
        pros: 'Ambang batas ketat mendeteksi masalah beberapa detik lebih awal.',
        cons: 'Terlalu banyak alarm palsu membuat engineer kebal dan mengabaikan insiden nyata.',
      },
    ],
    problem:
      'Ribuan alert ambang batas CPU pada masing-masing server membanjiri tim SRE dengan alarm palsu.',
    solution:
      'Google SRE beralih ke alert burn-rate SLO multi-window yang hanya berbunyi saat error rate mengancam budget ketersediaan bulanan.',
    outcome:
      'Mengurangi kelelahan tim on-call sekaligus mempercepat deteksi insiden nyata.',
    steps: {
      'al-1': {
        shortLabel: 'Alert SLO',
        title: 'Bangunkan tim karena keluhan user, bukan CPU sesaat',
        description:
          'CPU 85% sementara user tetap mendapat 200 OK bukanlah darurat. Bunyikan PagerDuty hanya saat burn-rate SLO mengancam user.',
        keyIdea: 'Setiap alert yang membangunkan orang di tengah malam wajib punya tindakan jelas dan tautan Runbook.',
      },
    },
  },
  'correlation-id': {
    title: 'Correlation ID',
    subtitle: 'Menandai setiap log, antrean tugas, dan panggilan API dengan satu ID bersama agar mudah dilacak.',
    learningObjectives: [
      'Membuat X-Correlation-Id di API Gateway',
      'Meneruskan Correlation ID lintas HTTP dan Message Queue',
      'Perbedaan Correlation ID dan Trace ID',
    ],
    explanation:
      'Correlation ID (`X-Correlation-Id` atau `X-Request-Id`) adalah pengenal unik yang dibuat di pintu masuk sistem dan diteruskan ke setiap panggilan HTTP/gRPC, payload message queue, dan log JSON yang berasal dari alur pengguna yang sama.\n\nBayangkan Correlation ID seperti nomor gelang pasien di rumah sakit: sejak Anda masuk IGD, lalu ke ruang rontgen, laboratorium darah, hingga apotek, semua bagian menuliskan nomor gelang yang sama di catatan Anda — sehingga seluruh riwayat Anda bisa dicari dengan satu nomor saja.',
    coreMechanics: [
      'Edge Generation: Gateway membuat UUIDv4/ULID baru jika header belum ada.',
      'Async Propagation: Sisipkan Correlation ID ke dalam header pesan Kafka/SQS agar background worker tetap menyambung.',
      'Dukungan Pelanggan: Kembalikan `X-Request-Id` di respons error HTTP agar user bisa melaporkannya ke CS.',
    ],
    whenToUse: [
      'Pasang Correlation ID di setiap API backend — bahkan di monolith tunggal, ini memisahkan log antar-user dengan rapi.',
    ],
    whenToAvoid: [
      'Jangan langsung mempercayai string sembarang dari client tanpa sanitasi panjang/karakter (cegah log injection).',
    ],
    tradeoffs: [
      {
        aspect: 'Correlation ID vs Trace ID',
        pros: 'Correlation ID sangat sederhana (cukup 1 header + 1 field log) tanpa infrastruktur agent tambahan.',
        cons: 'Tidak mengukur durasi waterfall parent-child secara otomatis seperti Distributed Tracing.',
      },
    ],
    problem:
      'Saat merchant melapor pembayaran gagal, mencari log berdasarkan jam di antara ribuan request serentak memakan waktu lama.',
    solution:
      'Stripe mengembalikan `Request-Id: req_...` di setiap respons HTTP dan menempelkannya di semua log internal serta webhook.',
    outcome:
      'Tim support dan engineer langsung menemukan jejak eksekusi yang gagal dalam sekali cari.',
    steps: {
      'cid-1': {
        shortLabel: 'Tandai & Lacak',
        title: 'Satu ID menembus API, Queue, dan Worker',
        description:
          'API Gateway membuat `X-Correlation-Id: req_8f21`, lalu meneruskannya ke Orders, Kafka, dan Email Worker.',
        keyIdea: 'Saat user melapor "Error ID: req_8f21", satu pencarian saja langsung menampilkan semua log lintas service.',
      },
    },
  },
  'idempotency-key': {
    title: 'Idempotency Key',
    subtitle: 'Membuat retry 100% aman agar klik ganda atau gangguan jaringan tidak pernah menagih pelanggan dua kali.',
    learningObjectives: [
      'Arti Idempotensi pada HTTP & pembayaran',
      'Menyimpan Idempotency-Key + hasil respons di Redis/DB',
      'Menangani request duplikat yang masuk bersamaan',
    ],
    explanation:
      'Idempotency Key adalah token unik yang dibuat oleh client (umumnya UUIDv4) dan dikirim melalui header (`Idempotency-Key`) pada request pengubah data (`POST`/`PATCH`). Server mencatat kunci tersebut secara atomik beserta respons pertamanya, sehingga retry berikutnya dengan kunci yang sama langsung mengembalikan hasil pertama tanpa mengulang eksekusi.\n\nBayangkan Idempotency Key seperti tombol lift: menekan tombol "Lantai 5" sekali akan menyalakan lampu; menekannya 10 kali lagi karena tidak sabar TIDAK akan mendatangkan 10 lift — tetap hanya mengantar Anda ke Lantai 5 satu kali.',
    coreMechanics: [
      'Client-Generated Key: Client membuat 1 UUID per niat transaksi (mis. 1 kali klik bayar) dan memakainya ulang saat retry.',
      'Atomic Lock + Cache: Simpan hasil sukses selama 24 jam agar retry mengembalikan respons yang identik.',
      'Payload Hash Check: Tolak dengan `422` jika kunci lama dipakai ulang dengan isi body yang berbeda.',
    ],
    whenToUse: [
      'Wajib diterapkan pada semua endpoint pembayaran, transfer bank, pembuatan pesanan, dan penerima webhook.',
    ],
    whenToAvoid: [
      'Tidak diperlukan pada metode yang secara alami idempoten seperti `GET`, `PUT` (timpa penuh), atau `DELETE`.',
    ],
    tradeoffs: [
      {
        aspect: 'Penyimpanan & TTL',
        pros: 'Menghilangkan risiko tagihan ganda di jaringan seluler yang tidak stabil.',
        cons: 'Membutuhkan penyimpanan kunci + payload respons di Redis/Postgres selama 24–72 jam.',
      },
    ],
    problem:
      'Pengguna HP di terowongan sering putus koneksi tepat setelah menekan "Bayar", membuat aplikasi melakukan retry dan menagih dua kali.',
    solution:
      'Stripe menyimpan `Idempotency-Key` di lapisan database atomik sehingga setiap retry memutar ulang hasil transaksi aslinya.',
    outcome:
      'Retry pembayaran menjadi 100% aman di jaringan seluler yang buruk.',
    steps: {
      'ik-1': {
        shortLabel: 'Retry Aman',
        title: 'Kunci sama, hasil sama — ditagih hanya sekali',
        description:
          'Client mengirim `POST /pay` dengan `Idempotency-Key: pay_abc`. Saat jaringan putus dan client mengulang dengan kunci yang sama, server mengembalikan hasil cache tanpa memotong saldo lagi.',
        keyIdea: 'Tanpa Idempotency Key, mengulang request timeout pada pembayaran berisiko menagih pelanggan dua kali.',
      },
    },
  },
  locking: {
    title: 'Locking (Optimistic, Pessimistic, Distributed)',
    subtitle: 'Mengatur akses eksklusif ke data bersama di dalam satu database maupun lintas banyak server.',
    learningObjectives: [
      'Pessimistic Locking (SELECT FOR UPDATE)',
      'Optimistic Locking (kolom version / CAS)',
      'Distributed Lock (Redis SET NX EX) & Fencing Token',
    ],
    explanation:
      'Locking menserialisasi akses bersamaan ke resource bersama guna mencegah race condition. Pessimistic locking mengunci baris sejak awal (`SELECT FOR UPDATE`); Optimistic locking mengecek konflik saat commit memakai kolom `version`; Distributed locking mengoordinasikan kunci lintas mesin lewat Redis (`SET NX PX`) atau lease etcd.\n\nBayangkan Locking seperti kunci toilet di kedai kopi: **Pessimistic** berarti membawa kunci fisik agar orang lain menunggu di luar sampai Anda selesai. **Optimistic** berarti tidak bawa kunci — Anda masuk, lalu saat mau keluar mengecek apakah ada yang mengubah ruangan; jika ada, Anda mengulang prosesnya.',
    coreMechanics: [
      'Optimistic (`WHERE id = 1 AND version = 5`): Tanpa tunggu lock; retry jika terjadi bentrokan.',
      'Pessimistic (`SELECT ... FOR UPDATE`): Mengunci baris DB sampai `COMMIT`; ideal untuk rebutan stok panas.',
      'Distributed Lock + Fencing Token: Sertakan TTL (agar tidak nyangkut saat server crash) dan token angka naik.',
    ],
    whenToUse: [
      'Pakai Optimistic untuk edit ringan yang jarang bentrok; Pessimistic untuk flash sale; Distributed Lock untuk cron job agar hanya 1 pod yang jalan.',
    ],
    whenToAvoid: [
      'Jangan pernah membuat Distributed Lock tanpa batas waktu TTL — jika worker mati, kunci akan terkunci selamanya!',
    ],
    tradeoffs: [
      {
        aspect: 'Kecepatan vs Persaingan (Contention)',
        pros: 'Optimistic sangat kencang saat konflik jarang terjadi.',
        cons: 'Saat 1.000 orang berebut 1 barang bersamaan, Optimistic memicu terlalu banyak retry — Pessimistic lebih unggul di situ.',
      },
    ],
    problem:
      'Ribuan penggemar mengklik kursi konser yang sama persis pada detik penjualan dibuka.',
    solution:
      'Lease atomik Redis (`SET seat:A12 user_99 NX EX 600`) mengunci kursi selama 10 menit saat checkout, diperkuat cek ACID di database saat bayar.',
    outcome:
      'Mencegah kursi terjual ganda dan otomatis melepas kursi jika keranjang ditinggalkan.',
    steps: {
      'lk-1': {
        shortLabel: '3 Jenis Lock',
        title: 'Memilih Optimistic, Pessimistic & Distributed Lock',
        description:
          'Optimistic cocok saat konflik jarang, Pessimistic saat rebutan ketat, dan Distributed Lock (Redis/etcd) untuk koordinasi antar-server.',
        keyIdea: 'Distributed lock wajib memiliki TTL (agar aman jika server crash) dan Fencing Token.',
      },
    },
  },
  containers: {
    title: 'Containers & Orchestration',
    subtitle: 'Mengemas aplikasi dengan Docker agar berjalan identik di mana saja, lalu mengaturnya dengan Kubernetes.',
    learningObjectives: [
      'Container (namespaces/cgroups) vs Virtual Machine',
      'Image Docker immutable & multi-stage build',
      'Orkestrasi (Kubernetes): Pod, scaling, self-healing',
    ],
    explanation:
      'Container (Docker/OCI) mengemas kode aplikasi beserta seluruh dependensinya ke lingkungan terisolasi memakai Linux namespaces dan cgroups dengan berbagi kernel OS host. Orkestrator seperti Kubernetes mengotomatiskan penjadwalan, scaling, dan pemulihan otomatis (self-healing) di cluster server.\n\nBayangkan Container seperti peti kemas standar di pelabuhan: dulu sebelum ada peti kemas, memindahkan barang curah antar kapal itu lambat dan sering rusak ("jalan di laptop saya, error di server!"). Dengan peti kemas standar, derek (Kubernetes) bisa mengangkat dan menumpuk aplikasi apa saja ke server mana saja secara identik.',
    coreMechanics: [
      'Namespaces & cgroups: Mengisolasi proses tiap container dan membatasi RAM/CPU.',
      'Multi-Stage Builds: Compile kode di tahap build, lalu salin hanya hasil akhirnya ke image runtime yang kecil.',
      'Reconciliation Loop: Kubernetes terus menyamakan jumlah Pod aktual dengan target yang diinginkan.',
    ],
    whenToUse: [
      'Gunakan Docker untuk kesamaan lingkungan dev-ke-produksi dan deployment CI/CD yang bersih.',
    ],
    whenToAvoid: [
      'Jangan memaksakan cluster Kubernetes multi-node yang rumit untuk aplikasi kecil — pakai runner terkelola (Cloud Run/Fly.io) saja.',
    ],
    tradeoffs: [
      {
        aspect: 'Container vs VM',
        pros: 'Booting di bawah 1 detik, hemat RAM, dan kepadatan server tinggi.',
        cons: 'Berbagi kernel host memberi isolasi sedikit lebih tipis dibanding VM penuh.',
      },
    ],
    problem:
      'Menjalankan berbagai layanan Python, Java, dan Node langsung di VM memicu konflik versi dependensi.',
    solution:
      'Spotify membakukan seluruh layanan menjadi image Docker immutable yang dikelola di atas Kubernetes.',
    outcome:
      'Deploy lebih cepat, utilisasi server lebih tinggi, dan pemulihan otomatis saat hardware rusak.',
    steps: {
      'cnt-1': {
        shortLabel: 'Docker + K8s',
        title: 'Kemas sekali, jalankan identik di server mana pun',
        description:
          'Docker mengemas aplikasi + runtime menjadi satu image ringan. Kubernetes menjalankannya di node sehat dan me-restart otomatis jika crash.',
        keyIdea: 'Container berbagi kernel Linux host sehingga menyala dalam milidetik, bukan menit seperti VM.',
      },
    },
  },
  sso: {
    title: 'SSO (Single Sign-On)',
    subtitle: 'Login sekali lewat Google, Okta, atau Azure AD untuk masuk ke puluhan aplikasi secara aman.',
    learningObjectives: [
      'Identity Provider (IdP) vs Service Provider (SP)',
      'OIDC (OAuth2 + ID Token) vs SAML 2.0',
      'Offboarding terpusat & penegakan MFA',
    ],
    explanation:
      'Single Sign-On (SSO) adalah arsitektur autentikasi terfederasi di mana banyak aplikasi (Service Provider) menyerahkan proses login ke satu Identity Provider (IdP) pusat melalui OpenID Connect (OIDC/JWT) atau SAML 2.0. Pengguna cukup login sekali di IdP untuk mengakses seluruh aplikasi terhubung.\n\nBayangkan SSO seperti gelang tiket terusan di taman hiburan: daripada membeli tiket terpisah di setiap wahana (mengetik password baru di 20 aplikasi), Anda cukup verifikasi sekali di gerbang utama (Google/Okta), mendapat gelang resmi, dan langsung bisa naik semua wahana!',
    coreMechanics: [
      'OIDC: Lapisan JSON/JWT modern di atas OAuth 2.0 — ideal untuk web & mobile.',
      'SAML 2.0: Standar berbasis XML yang populer di tim IT perusahaan B2B (Okta, Azure AD).',
      'PKCE + `state`: Melindungi alur redirect dari serangan CSRF dan pencurian kode otorisasi.',
    ],
    whenToUse: [
      'Gunakan OIDC ("Login dengan Google/GitHub") untuk aplikasi konsumen dan SAML/OIDC untuk SaaS B2B enterprise.',
    ],
    whenToAvoid: [
      'Jangan pernah melewatkan validasi parameter `state` maupun klaim `aud` dan `iss` pada ID Token.',
    ],
    tradeoffs: [
      {
        aspect: 'Risiko Sentralisasi',
        pros: 'Mencabut akses karyawan yang resign cukup 1 klik dan MFA terpusat.',
        cons: 'Jika Identity Provider pusat tumbang, sesi login baru sementara terhambat.',
      },
    ],
    problem:
      'Perusahaan besar harus bisa mencabut akses ke Slack, GitHub, dan Jira dalam hitungan detik saat karyawan keluar.',
    solution:
      'Integrasi SSO Okta/Azure AD + SCIM otomatis memutus seluruh sesi dari satu direktori pusat.',
    outcome:
      'Menghilangkan akun yatim dan menyederhanakan kepatuhan keamanan perusahaan.',
    steps: {
      'sso-1': {
        shortLabel: 'Alur OIDC',
        title: 'Satu Identity Provider tepercaya untuk semua aplikasi',
        description:
          'User klik "Sign in with Google/Okta" di App A, verifikasi + MFA sekali di IdP, lalu App B ikut otomatis masuk.',
        keyIdea: 'SSO memusatkan password & MFA di satu IdP — mencabut 1 akun langsung mengunci 50 aplikasi sekaligus.',
      },
    },
  },
  callbacks: {
    title: 'Callbacks (Async & OAuth)',
    subtitle: 'Memberikan URL balik per-request agar sistem luar bisa melapor saat tugas lambat atau login selesai.',
    learningObjectives: [
      'Respon sinkron vs pola Async Callback URL',
      'Callback redirect_uri pada OAuth2',
      'Mengamankan endpoint callback (allowlist & state)',
    ],
    explanation:
      'Dalam sistem terdistribusi, Callback adalah endpoint balik per-request (`callbackUrl` atau OAuth `redirect_uri`) yang disertakan pemanggil agar layanan eksternal dapat mengirimkan hasil penyelesaian pekerjaan atau otorisasi secara asinkron.\n\nBayangkan Callback seperti meninggalkan nomor HP di tempat laundry sibuk: daripada berdiri menunggu 2 jam di kasir, Anda memberikan nomor HP Anda khusus untuk *jas tersebut* lalu pulang; begitu jas selesai dicuci, petugas menelepon nomor itu.',
    coreMechanics: [
      'Async Job Callbacks: Client mengirim `callback_url` di `POST /jobs`; worker mengirim hasilnya saat selesai.',
      'OAuth Redirect Callbacks: Browser kembali ke `/auth/callback?code=...&state=...` setelah user menyetujui login.',
      'Strict Allowlist: Validasi domain `callbackUrl` agar tidak disalahgunakan untuk serangan SSRF atau Open Redirect.',
    ],
    whenToUse: [
      'Gunakan Callback untuk proses eksternal berdurasi lama (render video, verifikasi KYC, AI) serta alur redirect OAuth/pembayaran.',
    ],
    whenToAvoid: [
      'Jangan pernah mengizinkan user mengirim IP internal (`http://169.254.169.254`) sebagai `callbackUrl` — itu celah SSRF!',
    ],
    tradeoffs: [
      {
        aspect: 'Callback vs Polling',
        pros: 'Bebas request polling berulang dan notifikasi selesai secara instan.',
        cons: 'Endpoint callback Anda wajib bisa diakses lewat HTTPS publik dan aman terhadap retry.',
      },
    ],
    problem:
      'Pengguna meninggalkan situs untuk menyelesaikan verifikasi 3DS bank atau login Google, sehingga aplikasi butuh cara aman melanjutkan sesi.',
    solution:
      'Penyedia mengarahkan balik ke `callbackUrl` terdaftar yang membawa `code` sekali pakai dan token `state`.',
    outcome:
      'Serah-terima mulus antara sistem pihak ketiga dan aplikasi Anda tanpa menahan koneksi terbuka.',
    steps: {
      'cbk-1': {
        shortLabel: 'Callback URL',
        title: 'Memberikan alamat balik untuk penyelesaian asinkron',
        description:
          'Anda mengirim tugas render dengan `callbackUrl`. API langsung membalas `202 Accepted`, lalu 3 menit kemudian mengirim hasil akhirnya ke URL tersebut.',
        keyIdea: 'Callback adalah alamat balik per-request, berbeda dengan Webhook yang didaftarkan sekali untuk semua event.',
      },
    },
  },
  webhooks: {
    title: 'Webhooks',
    subtitle: 'Notifikasi dorong (HTTP push) berbasis event dari platform SaaS ke server Anda — diamankan tanda tangan HMAC.',
    learningObjectives: [
      'Callback (per-request) vs Webhook (langganan event global)',
      'Verifikasi tanda tangan HMAC-SHA256 webhook',
      'ACK 200 cepat + antrean asinkron + retry',
    ],
    explanation:
      'Webhook adalah endpoint HTTP yang didaftarkan pengguna untuk menerima dorongan `POST` real-time setiap kali event tertentu terjadi di platform eksternal (mis. `payment.succeeded`, `git.push`). Penerima webhook yang baik memverifikasi tanda tangan HMAC-SHA256, menaruh payload ke antrean lokal, dan segera membalas `200 OK`.\n\nBayangkan Webhook seperti berlangganan majalah: Anda cukup mendaftarkan alamat rumah sekali saja ke penerbit, lalu setiap kali edisi baru terbit, kurir otomatis mengantarnya ke kotak surat Anda — tanpa Anda harus berjalan ke toko setiap pagi bertanya "Sudah terbit belum?".',
    coreMechanics: [
      'HMAC Verification: Hitung `HMAC_SHA256(secret, rawBody)` dan bandingkan secara timing-safe.',
      'Fast 200 ACK: Penyedia akan timeout dalam 3–5 detik; proses berat wajib masuk queue lokal.',
      'Idempotency: Deduplikasi event memakai `event.id` karena pengiriman ulang bisa terjadi.',
    ],
    whenToUse: [
      'Gunakan Webhook untuk bereaksi terhadap event pihak ketiga (pembayaran Stripe/Midtrans, PR GitHub, pesan WhatsApp).',
    ],
    whenToAvoid: [
      'Jangan pernah memercayai payload webhook tanpa memverifikasi signature HMAC-nya — siapa saja di internet bisa mengirim JSON palsu ke URL Anda!',
    ],
    tradeoffs: [
      {
        aspect: 'Push vs Pull',
        pros: 'Pengiriman event real-time tanpa pemborosan polling.',
        cons: 'Jika server Anda mati, Anda bergantung pada jadwal retry pengirim (siapkan cron rekonsiliasi sebagai cadangan).',
      },
    ],
    problem:
      'Server merchant yang lambat mengalami timeout saat menerima webhook sehingga memicu retry berulang dan konfirmasi pembayaran terlewat.',
    solution:
      'Penyedia menandatangani body dengan HMAC-SHA256 dan menganjurkan pola "verifikasi -> masukkan queue -> balas 200 OK cepat".',
    outcome:
      'Pengiriman event yang andal dan anti-pemalsuan di jutaan integrasi.',
    steps: {
      'wh-1': {
        shortLabel: 'Push & Verify',
        title: 'Verifikasi HMAC, balas 200 cepat, proses di antrean',
        description:
          'Stripe mengirim `invoice.paid` ke `/webhooks/stripe`. Handler memverifikasi `Stripe-Signature`, menaruhnya ke queue, dan membalas `200 OK` di bawah 50 ms!',
        keyIdea: 'Jangan proses DB/email lambat langsung di handler webhook — verifikasi, antrekan, dan balas 200 OK secepat mungkin.',
      },
    },
  },
};
