import type { LessonTranslation } from './types';

export const LESSONS_ID_PART10: Record<string, LessonTranslation> = {
  'single-api': {
    title: 'Single API (Unified Endpoint & BFF)',
    subtitle: 'Menggabungkan banyak panggilan microservice di balik satu API terpadu agar aplikasi lebih cepat dan kode frontend lebih sederhana.',
    learningObjectives: [
      'Kenapa banyak panggilan API terpisah memperlambat aplikasi mobile dan web',
      'Bagaimana Single API / Backend-for-Frontend (BFF) menggabungkan panggilan internal',
      'Menyeimbangkan kemudahan klien dengan ketergantungan layer agregasi & ukuran payload',
    ],
    steps: {
      'sapi-1': {
        shortLabel: 'API Terpecah',
        title: 'Banyak panggilan micro-API membuat antrean lambat di klien',
        description:
          'Tanpa Single API, aplikasi mobile yang membuka satu layar harus memanggil User Service, Cart Service, Pricing Service, dan Promo Service satu per satu lewat jaringan seluler yang lambat, sehingga waktu muat membengkak.',
        keyIdea: 'Setiap tambahan perjalanan bolak-balik lewat internet publik menambah latensi 50–150 ms di jaringan mobile.',
      },
      'sapi-2': {
        shortLabel: 'Single API',
        title: 'Single API menggabungkan panggilan secara paralel di dalam datacenter',
        description:
          'Klien cukup mengirim SATU permintaan ke Single API (atau BFF). Di dalam jaringan datacenter yang super cepat (< 2 ms), Single API memanggil User, Cart, dan Pricing bersamaan, memberi nilai cadangan jika Promo lambat, lalu mengembalikan satu JSON rapi.',
        keyIdea: 'Pindahkan koordinasi panggilan dari jaringan klien yang lambat ke satu Single API di sisi server.',
      },
    },
    explanation:
      'Single API (sering disebut Unified API atau Backend-for-Frontend / BFF) adalah satu titik pintu API terpadu yang melayani kebutuhan aplikasi klien agar klien tidak perlu memanggil puluhan layanan internal secara terpisah. Single API menerima satu permintaan dari klien, mengambil data dari beberapa layanan belakang secara bersamaan di jaringan internal yang cepat, lalu mengembalikan satu respons gabungan yang rapi.\n\nBayangkan petugas resepsionis hotel: daripada Anda menelepon dapur, laundry, taksi, dan spa satu per satu lewat saluran berbeda, Anda cukup menelepon resepsionis satu kali, lalu resepsionis mengurus semuanya dan menghubungi Anda kembali saat semua sudah siap.',
    whyImplement:
      'Backend modern sering dipecah menjadi banyak layanan kecil, tetapi aplikasi mobile dan web akan terasa lambat jika harus mengirim 6–10 permintaan terpisah lewat internet. Single API menyembunyikan kerumitan layanan internal, memangkas waktu tunggu, dan membuat kode frontend jauh lebih bersih.',
    goals: [
      'Mengurangi perjalanan bolak-balik HTTP dari klien menjadi cukup satu panggilan per layar atau alur kerja',
      'Memisahkan aplikasi frontend dari perubahan struktur microservice di backend',
      'Menyatukan autentikasi, pembatasan trafik, timeout, dan fallback parsial di satu tempat',
    ],
    benefits: [
      'Waktu buka halaman dan layar aplikasi jauh lebih cepat, terutama di jaringan seluler 3G/4G',
      'Ukuran data lebih hemat karena hanya field yang benar-benar dibutuhkan yang dikirim ke klien',
      'Tetap tangguh: jika layanan non-kritis (seperti promo/rekomendasi) gagal, layar utama tetap tampil normal',
    ],
    coreMechanics: [
      'Fan-Out Paralel: Memanggil layanan-layanan internal yang independen secara bersamaan (misalnya Promise.allSettled atau goroutine).',
      'Pembentukan Payload: Menggabungkan dan memangkas data khusus sesuai kebutuhan klien (ringkas untuk mobile, lebih lengkap untuk web).',
      'Isolasi Kegagalan Parsial: Memberi timeout singkat dan nilai cadangan untuk layanan opsional agar satu gangguan kecil tidak merusak seluruh layar.',
    ],
    whenToUse: [
      'Gunakan Single API / BFF saat satu layar UI membutuhkan data dari 3+ layanan backend atau saat melayani aplikasi mobile di jaringan lambat.',
      'Gunakan untuk menyembunyikan protokol internal (seperti gRPC) di balik satu kontrak API publik yang rapi.',
    ],
    whenToAvoid: [
      'Hindari menaruh logika bisnis berat atau query database langsung di dalam layer Single API.',
      'Hindari memaksakan satu bentuk payload kaku untuk semua jenis klien jika kebutuhan web, mobile, dan IoT sangat berbeda — pisahkan menjadi BFF per klien.',
    ],
    tradeoffs: [
      {
        aspect: 'Kecepatan Klien vs Layer Tambahan',
        pros: 'Memangkas round-trip jaringan publik dan menyederhanakan kode frontend dengan satu respons terpadu.',
        cons: 'Menambah satu komponen perantara di server yang harus diskalakan dan dijaga agar tidak menjadi bottleneck.',
      },
      {
        aspect: 'Kopling & Kepemilikan Rilis',
        pros: 'Layanan internal bisa diubah atau dipecah tanpa merusak aplikasi mobile yang sudah rilis.',
        cons: 'Setiap tambahan field baru di UI mungkin perlu pembaruan di layer Single API kecuali memakai komposisi berbasis skema seperti GraphQL.',
      },
    ],
    problem:
      'Satu layar beranda membutuhkan data profil pengguna, riwayat tontonan, rekomendasi, dan lisensi; memanggil tiap layanan langsung dari TV dan HP membuat startup aplikasi lambat dan kode klien rapuh.',
    solution:
      'Netflix menerapkan endpoint Single API / BFF per jenis perangkat yang memanggil layanan internal secara paralel lewat RPC cepat, menerapkan timeout ketat per layanan, dan mengembalikan satu payload siap tampil.',
    outcome:
      'Memangkas jumlah round-trip startup di aplikasi mobile secara drastis sekaligus memberi kebebasan tim backend mengubah microservice secara independen.',
  },
  'concurrency-vs-parallelism': {
    title: 'Concurrency vs Parallelism',
    subtitle: 'Mengelola banyak tugas sekaligus secara bergantian (Concurrency) vs menjalankan banyak tugas pada detik yang sama persis (Parallelism).',
    learningObjectives: [
      'Perbedaan mendasar antara Concurrency (struktur pengelolaan) dan Parallelism (eksekusi fisik)',
      'Kapan Concurrency pada satu core sangat unggul (pekerjaan I/O seperti database & jaringan)',
      'Kapan Parallelism multi-core dibutuhkan (pekerjaan berat CPU seperti olah gambar & enkripsi)',
    ],
    steps: {
      'cvp-1': {
        shortLabel: 'Concurrency',
        title: 'Concurrency: 1 core CPU bergantian menangani banyak tugas I/O',
        description:
          'Concurrency berarti menyusun program agar mampu menangani banyak tugas yang waktunya tumpang tindih. Bahkan di 1 core CPU saja, sistem bisa memulai Tugas A, lalu langsung berpindah ke Tugas B saat Tugas A sedang menunggu balasan database atau jaringan.',
        keyIdea: 'Concurrency adalah tentang mengelola banyak hal sekaligus — memanfaatkan waktu tunggu I/O agar CPU tidak menganggur.',
      },
      'cvp-2': {
        shortLabel: 'Parallelism',
        title: 'Parallelism: Banyak core CPU bekerja bersamaan pada detik yang sama',
        description:
          'Parallelism berarti benar-benar menjalankan dua atau lebih komputasi secara fisik pada detik yang sama persis memakai banyak core CPU. Pekerjaan berat CPU seperti mengolah video, resize gambar, atau enkripsi menjadi jauh lebih cepat saat dibagi ke banyak core.',
        keyIdea: 'Parallelism adalah tentang mengerjakan banyak hal sekaligus secara fisik untuk melipatgandakan kecepatan hitung.',
      },
    },
    explanation:
      'Concurrency adalah kemampuan mengelola dan memajukan banyak tugas dalam rentang waktu yang tumpang tindih dengan cara berpindah-pindah tugas saat salah satunya sedang menunggu (misalnya menunggu balasan database atau jaringan). Parallelism adalah menjalankan banyak tugas pada detik fisik yang sama persis menggunakan beberapa core CPU sekaligus.\n\nBayangkan memasak di dapur: Concurrency adalah satu orang koki yang mengerjakan dua masakan — sambil menunggu sup mendidih di kompor, ia memotong sayuran untuk salad. Parallelism adalah mempekerjakan dua koki yang memasak sup dan salad pada detik yang sama persis.',
    whyImplement:
      'Memilih model yang salah membuat server boros memori atau macet: menjalankan hitungan CPU berat di event loop tunggal membuat seluruh pengguna lain macet menunggu, sedangkan membuat ribuan thread OS hanya untuk menunggu jaringan memboroskan RAM.',
    goals: [
      'Menjaga CPU tetap produktif saat menunggu jaringan atau disk menggunakan concurrency asinkron',
      'Mempercepat hitungan berat dengan membagi tugas independen ke banyak core CPU secara paralel',
      'Mengenali apakah beban kerja bersifat I/O-bound atau CPU-bound sebelum memilih arsitektur eksekusi',
    ],
    benefits: [
      'Concurrency memungkinkan satu server melayani puluhan ribu koneksi jaringan bersamaan dengan pemakaian RAM yang kecil',
      'Parallelism memangkas waktu proses untuk olah data besar, rendering media, dan komputasi berat',
      'Menggabungkan keduanya (async I/O + worker pool multi-core) memaksimalkan seluruh kapasitas hardware',
    ],
    coreMechanics: [
      'Event Loop / Async Coroutines (Concurrency): Satu thread memarkir tugas yang menunggu I/O dan langsung mengerjakan tugas lain yang siap tanpa beban ganti thread OS.',
      'Multi-Core Threads / Worker Pools (Parallelism): Sistem operasi menjadwalkan thread atau proses terpisah ke core CPU fisik yang berbeda secara bersamaan.',
      'Model Hibrida (Go Goroutines / Tokio / Node Worker Threads): Scheduler memetakan ribuan tugas concurrent ringan ke N core CPU paralel.',
    ],
    whenToUse: [
      'Gunakan Concurrency asinkron (async/await, event loop, goroutine) untuk API yang banyak menunggu database/HTTP, server chat, dan gateway.',
      'Gunakan Parallelism (worker thread, multiprocessing, batch job) untuk pekerjaan berat CPU seperti buat PDF, kompresi gambar/video, dan analitik.',
    ],
    whenToAvoid: [
      'Hindari menjalankan loop hitungan CPU berat secara sinkron di event loop tunggal (seperti thread utama Node.js) karena akan membekukan semua request lain.',
      'Hindari membuat ribuan thread OS hanya untuk menunggu I/O sederhana — konsumsi RAM dan context-switch akan menjatuhkan throughput.',
    ],
    tradeoffs: [
      {
        aspect: 'Async Concurrency vs Multi-Thread Parallelism',
        pros: 'Async concurrency memakai memori sangat kecil per tugas dan menghindari banyak bug kunci data di satu core.',
        cons: 'Tidak bisa mempercepat hitungan murni CPU sendirian; tetap butuh worker pool atau multi-proses untuk memakai semua core CPU.',
      },
      {
        aspect: 'Thread Berbagi Memori vs Proses Terisolasi',
        pros: 'Thread berbagi memori sehingga pertukaran data sangat cepat tanpa serialisasi.',
        cons: 'Memori yang dibagi bersama rawan memicu race condition, deadlock, dan bug waktu yang sulit dilacak.',
      },
    ],
    problem:
      'Server tradisional yang membuat satu thread per koneksi cepat kehabisan RAM dan habis waktu CPU hanya untuk berpindah antar-thread saat 10.000+ klien terhubung bersamaan.',
    solution:
      'Nginx menjalankan satu worker event-loop non-blocking per core CPU: tiap worker menangani ribuan koneksi secara concurrent, sementara semua worker berjalan paralel di seluruh core.',
    outcome:
      'Memungkinkan satu server standar menangani 100.000+ koneksi bersamaan dengan overhead memori yang rendah.',
  },
  'concurrency-hazards': {
    title: 'Masalah Concurrency: Race Condition, Deadlock, Starvation & Non-determinism',
    subtitle: 'Empat bug klasik yang muncul saat banyak thread atau request mengakses data yang sama — beserta cara mencegah masing-masing.',
    learningObjectives: [
      'Bagaimana Race Condition merusak data akibat urutan baca-tulis yang bertabrakan',
      'Bagaimana Deadlock membekukan dua proses yang saling menunggu kunci selamanya',
      'Bagaimana Starvation membuat tugas prioritas rendah tidak pernah kebagian sumber daya',
      'Kenapa Non-determinism membuat bug concurrency sulit direproduksi dan diuji',
    ],
    steps: {
      'chz-1': {
        shortLabel: 'Race Condition',
        title: 'Race Condition: Dua request saling menimpa perubahan data',
        description:
          'Race Condition terjadi ketika dua request membaca saldo yang sama (100) secara bersamaan, masing-masing mengurangi 40 menjadi 60, lalu menulis 60 ke database. Meski total uang keluar 80, saldo akhir malah salah menjadi 60 bukan 20.',
        keyIdea: 'Jangan pernah membaca lalu menghitung di memori aplikasi untuk data bersama — gunakan operasi atomik di database atau lock.',
      },
      'chz-2': {
        shortLabel: 'Deadlock',
        title: 'Deadlock: Saling tunggu melingkar membekukan transaksi selamanya',
        description:
          'Transaksi A mengunci Akun 1 lalu menunggu Akun 2. Pada saat yang sama, Transaksi B mengunci Akun 2 lalu menunggu Akun 1. Keduanya membeku selamanya saling menunggu sampai salah satunya dibatalkan oleh detektor deadlock atau timeout.',
        keyIdea: 'Selalu ambil beberapa kunci dalam urutan global yang konsisten (misalnya ID terkecil lebih dulu) dan pasang batas waktu kunci.',
      },
      'chz-3': {
        shortLabel: 'Starvation',
        title: 'Starvation: Tugas prioritas rendah tidak pernah kebagian giliran',
        description:
          'Starvation terjadi ketika sebuah tugas sudah siap berjalan tetapi terus-menerus kalah antrean dari tugas berprioritas tinggi atau rakus yang terus datang, sehingga tugas tersebut menunggu tanpa batas waktu. Solusinya adalah antrean adil dan peningkatan prioritas bertahap (aging).',
        keyIdea: 'Gunakan penjadwalan adil (antrean FIFO atau priority aging) agar tugas yang menunggu lama pasti naik ke depan.',
      },
      'chz-4': {
        shortLabel: 'Non-determinism',
        title: 'Non-determinism: Input sama menghasilkan output berbeda tiap kali dijalankan',
        description:
          'Pada sistem concurrent, jadwal thread dan keterlambatan jaringan berubah-ubah di setiap eksekusi. Jika hasil bergantung pada pesan mana yang datang lebih dulu (A lalu B vs B lalu A), tes yang sama bisa lulus 99 kali lalu gagal acak di percobaan ke-100.',
        keyIdea: 'Kendalikan non-determinism dengan nomor urut (sequence), pengecekan versi, idempotency key, dan state machine yang tegas.',
      },
    },
    explanation:
      'Saat banyak request atau thread berjalan bersamaan dan berbagi data yang sama, muncul empat masalah klasik: Race Condition (dua perubahan saling menimpa sehingga data salah), Deadlock (dua proses saling mengunci dan menunggu selamanya), Starvation (sebuah tugas terus dilewati sehingga tidak pernah berjalan), dan Non-determinism (hasil program berubah-ubah tergantung waktu kedatangan).\n\nBayangkan persimpangan jalan ramai tanpa lampu merah: Race Condition seperti dua mobil berebut satu tempat parkir bersamaan; Deadlock seperti empat mobil saling mengunci di tengah persimpangan sehingga tidak ada yang bisa maju; Starvation seperti mobil dari gang kecil yang tidak pernah bisa keluar karena jalan utama tidak pernah putus; dan Non-determinism seperti hasil perjalanan yang berubah-ubah tergantung mobil mana yang duluan melaju.',
    whyImplement:
      'Bug concurrency jarang terlihat di laptop developer saat hanya ada 1 pengguna, tetapi langsung merusak saldo data, membekukan server, dan memicu insiden aneh begitu ribuan pengguna mengakses sistem secara bersamaan.',
    goals: [
      'Mencegah hilangnya pembaruan data dan saldo korup akibat Race Condition',
      'Menghilangkan ketergantungan kunci melingkar dan antrean macet akibat Deadlock serta Starvation',
      'Membuat alur concurrent tetap dapat diprediksi dan mudah dilacak meski waktu eksekusi bersifat Non-deterministik',
    ],
    benefits: [
      'Angka keuangan dan stok barang tetap akurat meski diserbu ribuan request pada detik yang sama',
      'Layanan tetap responsif di bawah beban tinggi tanpa membeku atau melupakan tugas latar belakang',
      'Bug lebih mudah direproduksi dan diuji berkat versi data serta urutan penguncian yang konsisten',
    ],
    coreMechanics: [
      'Race Condition: Terjadi saat hasil bergantung pada urutan baca-ubah-tulis bersamaan. Cegah dengan query atomik (UPDATE ... WHERE balance >= 40), row lock, atau optimistic versioning.',
      'Deadlock: Terjadi saat 2+ proses saling memegang kunci dan menunggu kunci lawannya. Cegah dengan mengambil kunci dalam urutan tetap (misal urutkan ID menaik) dan pasang lock_timeout.',
      'Starvation: Terjadi saat tugas rakus atau prioritas tinggi memonopoli CPU, kunci, atau antrean. Cegah dengan antrean adil (FIFO), kuota sumber daya, dan priority aging.',
      'Non-determinism: Terjadi saat urutan eksekusi berubah antar-percobaan akibat jadwal OS atau jitter jaringan. Kendalikan dengan sequence number, idempotency key, dan state machine deterministik.',
    ],
    whenToUse: [
      'Gunakan update atomik, row lock, atau optimistic locking setiap kali banyak request bisa mengubah baris data yang sama.',
      'Terapkan urutan penguncian yang konsisten dan timeout kapan pun satu transaksi perlu mengunci lebih dari satu resource.',
    ],
    whenToAvoid: [
      'Hindari menahan kunci database atau distributed lock sambil memanggil API HTTP eksternal yang lambat — itu memperbesar risiko deadlock dan starvation.',
      'Hindari menganggap pesan jaringan selalu tiba sesuai urutan kirim tanpa memeriksa nomor urut atau timestamp.',
    ],
    tradeoffs: [
      {
        aspect: 'Penguncian Ketat vs Throughput',
        pros: 'Lock dan isolasi ketat menghilangkan race condition sepenuhnya.',
        cons: 'Lock yang terlalu lebar menurunkan konkurensi, menambah waktu tunggu, dan rawan deadlock jika urutannya tidak konsisten.',
      },
      {
        aspect: 'Antrean Prioritas Ketat vs Penjadwalan Adil',
        pros: 'Prioritas ketat memastikan trafik VIP atau mendesak selesai lebih dulu.',
        cons: 'Bisa membuat tugas prioritas rendah mengalami starvation jika tidak disertai kuota adil atau aging.',
      },
    ],
    problem:
      'Transfer dompet bersamaan antara Akun A -> B dan B -> A menyebabkan saldo hilang (race condition) sekaligus transaksi database membeku (deadlock).',
    solution:
      'Sistem ledger memakai update atomik bersyarat, mengurutkan ID akun sebelum mengambil kunci `SELECT FOR UPDATE` agar urutan kunci selalu sama, dan memasang `lock_timeout` sebagai pengaman.',
    outcome:
      'Menghilangkan deadlock transfer dan menjamin saldo buku besar tetap akurat di bawah beban concurrent tinggi.',
  },
};
