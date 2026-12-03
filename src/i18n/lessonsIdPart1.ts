import type { LessonTranslation } from './types';

export const LESSONS_ID_PART2: Record<string, LessonTranslation> = {
  'sql-vs-nosql': {
    title: 'Pemilihan SQL vs NoSQL',
    subtitle: 'Memilih antara keteraturan transaksi ACID relasional atau kecepatan tulis horizontal NoSQL.',
    learningObjectives: [
      'Skema relasional & transaksi ACID',
      'Model Document, Key-Value, dan Wide-Column',
      'Pemodelan NoSQL berbasis pola akses',
    ],
    explanation:
      'SQL vs NoSQL adalah pilihan antara dua jenis database utama. SQL (relasional) menyimpan data dalam tabel dengan kolom yang rapi dan hubungan antar-tabel yang ketat, cocok untuk data transaksi yang butuh akurasi tinggi. NoSQL (non-relasional) menyimpan data dalam bentuk dokumen, key-value, atau kolom lebar yang fleksibel agar mampu menulis data dalam jumlah sangat besar dengan cepat.\n\nBayangkan SQL seperti lemari arsip kantor yang rapi: setiap map punya format kolom yang jelas dan saling terhubung lewat nomor induk. NoSQL seperti kotak penyimpanan fleksibel yang sangat besar: Anda bisa memasukkan jutaan catatan dengan cepat tanpa harus menyamakan format setiap catatan.',
    coreMechanics: [
      'SQL (RDBMS): Tabel terstruktur, foreign key, B-Tree index, dan transaksi ACID.',
      'Key-Value / Document (Redis, MongoDB, DynamoDB): Pencarian key O(1) super cepat dan dokumen JSON fleksibel.',
      'Wide-Column (Cassandra, ScyllaDB): Dioptimalkan untuk penulisan data raksasa secara terus-menerus.',
    ],
    whenToUse: [
      'Gunakan SQL untuk 90% kebutuhan aplikasi: akun user, pesanan, pembayaran, dan laporan.',
      'Gunakan NoSQL untuk telemetri IoT, leaderboard real-time, sesi user, dan riwayat chat skala besar.',
    ],
    whenToAvoid: [
      'Hindari NoSQL jika aplikasi Anda sering butuh query filter bebas lintas banyak kolom atau transaksi multi-tabel.',
    ],
    tradeoffs: [
      {
        aspect: 'Fleksibilitas Skema',
        pros: 'NoSQL memudahkan perubahan bentuk data tanpa mengunci tabel (ALTER TABLE).',
        cons: 'Validasi bentuk data berpindah ke kode aplikasi, rawan data tidak konsisten.',
      },
    ],
    problem:
      'Struk pembayaran perjalanan butuh keakuratan relasional ketat, sedangkan jutaan titik GPS pengemudi per detik akan melumpuhkan satu cluster SQL.',
    solution:
      'Uber memakai database relasional untuk transaksi keuangan dan mengarahkan data GPS berfrekuensi tinggi ke penyimpanan NoSQL terdistribusi.',
    outcome:
      'Nol pembayaran yang hilang sekaligus pelacakan posisi pengemudi secara real-time di seluruh dunia.',
    steps: {
      'sn-1': {
        shortLabel: 'Bandingkan',
        title: 'Relasi terstruktur vs skala fleksibel',
        description:
          'Database SQL (PostgreSQL, MySQL) menjaga skema dan transaksi ACID. NoSQL (DynamoDB, Cassandra) menukar JOIN kompleks demi kecepatan tulis horizontal.',
        keyIdea: 'Mulailah dengan PostgreSQL kecuali Anda punya alasan skala atau model data yang jelas untuk NoSQL.',
      },
    },
  },
  'read-replicas': {
    title: 'Read Replicas & Replication Lag',
    subtitle: 'Menskalakan database yang padat pembacaan sambil menangani jeda sinkronisasi.',
    learningObjectives: [
      'Replikasi asinkron Primary-Replica',
      'Konsistensi Read-Your-Own-Writes',
      'Menangani failover replika',
    ],
    explanation:
      'Read Replicas adalah teknik menyalin data dari satu database utama (Primary) ke satu atau beberapa database salinan (Replica). Database utama khusus menangani penulisan data (tambah, ubah, hapus), sedangkan database salinan melayani permintaan baca agar beban database utama tidak penuh.\n\nBayangkan seorang penulis buku (Primary DB) yang menerbitkan satu naskah asli, lalu mencetak 5 salinan fotokopi (Read Replicas) agar 500 orang bisa membaca bersamaan tanpa mengganggu penulis. Karena menyalin butuh waktu sepersekian detik, pembaca terkadang bisa melihat halaman versi beberapa saat yang lalu.',
    coreMechanics: [
      'WAL Streaming: Primary mengirim catatan perubahan log secara terus-menerus ke replika.',
      'Read-Your-Own-Writes: Sesaat setelah user mengedit profilnya, arahkan bacaannya ke Primary selama ~2 detik agar perubahannya langsung terlihat.',
    ],
    whenToUse: [
      'Gunakan Read Replicas saat CPU database utama penuh oleh query `SELECT`.',
    ],
    whenToAvoid: [
      'Read Replicas TIDAK menambah kapasitas tulis (`INSERT`/`UPDATE`) — untuk itu gunakan sharding atau queue.',
    ],
    tradeoffs: [
      {
        aspect: 'Replikasi Asinkron vs Sinkron',
        pros: 'Asinkron menjaga proses tulis tetap cepat.',
        cons: 'Asinkron berisiko kehilangan data beberapa milidetik terakhir jika Primary mati mendadak.',
      },
    ],
    problem:
      'Setelah developer membuat Pull Request baru, halaman redirect langsung membaca replika yang tertinggal beberapa milidetik dan memunculkan error 404.',
    solution:
      'GitHub mencatat waktu tulis terakhir di sesi user dan sementara mengarahkan pembacaan user tersebut ke Primary hingga replika mengejar.',
    outcome:
      'Skala baca meningkat puluhan kali lipat tanpa membingungkan pengguna dengan data yang seolah menghilang.',
    steps: {
      'rr-1': {
        shortLabel: 'Pisah Baca',
        title: 'Mengalihkan SELECT ke Read Replicas',
        description:
          'Mayoritas aplikasi adalah 80–95% baca. Arahkan semua tulis ke Primary DB, dan sebarkan query baca ke Read Replicas.',
        keyIdea: 'Read replicas melipatgandakan kapasitas baca, tapi tidak menambah kapasitas tulis.',
      },
    },
  },
  'database-indexing': {
    title: 'Database Indexing',
    subtitle: 'Mengubah pencarian 4 detik menjadi 2 milidetik dengan B-Tree tanpa mengorbankan kecepatan tulis.',
    learningObjectives: [
      'B-Tree vs Hash vs Inverted Index',
      'Urutan kolom pada Composite Index (leftmost prefix)',
      'Dampak perlambatan tulis & ukuran index',
    ],
    explanation:
      'Indexing database adalah teknik membuat struktur data tambahan (seperti B-tree) pada satu atau beberapa kolom tabel agar pencarian data jauh lebih cepat tanpa memindai seluruh baris tabel satu per satu.\n\nBayangkan seperti daftar isi atau indeks di bagian belakang buku yang langsung menunjuk ke nomor halaman tertentu, sehingga Anda tidak perlu membuka halaman 1 sampai 1.000 satu per satu.',
    coreMechanics: [
      'B+Tree Index: Mendukung pencarian `=`, `<`, `>`, `BETWEEN`, dan pengurutan `ORDER BY`.',
      'Composite Index `(user_id, created_at)`: Efektif untuk filter `user_id` saja atau keduanya, tapi tidak untuk `created_at` saja.',
      'Partial Index: Hanya meng-index baris yang aktif (`WHERE deleted_at IS NULL`) agar hemat RAM.',
    ],
    whenToUse: [
      'Pasang index pada foreign key, kolom pencarian unik (`email`, `user_id`), dan kolom pengurutan pada query panas.',
    ],
    whenToAvoid: [
      'Hindari memasang terlalu banyak index pada tabel yang sangat sering ditulis, atau pada kolom boolean (`true/false`).',
    ],
    tradeoffs: [
      {
        aspect: 'Kecepatan Baca vs Tulis',
        pros: 'Query `SELECT` dan `JOIN` menjadi ribuan kali lebih cepat.',
        cons: 'Setiap `INSERT`/`UPDATE`/`DELETE` harus memperbarui semua index yang ada.',
      },
    ],
    problem:
      'Meng-index seluruh baris di tabel media raksasa memakan ratusan GB RAM hanya untuk melayani pencarian foto aktif.',
    solution:
      'Instagram memakai Partial Index (`WHERE deleted_at IS NULL`) dan Composite Index `(user_id, created_at DESC)` agar index panas tetap muat di RAM.',
    outcome:
      'Pemakaian memori index turun drastis dan query feed tetap super cepat.',
    steps: {
      'idx-1': {
        shortLabel: 'B-Tree',
        title: 'Scan penuh O(N) vs Lookup B-Tree O(log N)',
        description:
          'Tanpa index, mencari 1 email di 10 juta baris butuh ~3,5 detik. Dengan B-Tree index, database cukup melompat 3–4 tingkat pohon dan selesai dalam 2 ms.',
        keyIdea: 'Index adalah struktur data terpisah yang mempercepat baca dengan biaya tambahan ruang disk dan sedikit perlambatan tulis.',
      },
    },
  },
  'data-partitioning': {
    title: 'Data Partitioning',
    subtitle: 'Memecah tabel raksasa menjadi potongan kecil agar query lebih cepat dan pembersihan data instan.',
    learningObjectives: [
      'Partisi Horizontal (rentang/hash) vs Vertikal',
      'Partition Pruning untuk data berbasis waktu',
      'Perbedaan Partitioning vs Sharding',
    ],
    explanation:
      'Data Partitioning adalah teknik memecah satu tabel database yang sangat besar menjadi bagian-bagian fisik yang lebih kecil (misalnya berdasarkan bulan atau wilayah) di dalam satu server database yang sama. Tujuannya agar pencarian data hanya memeriksa bagian yang relevan dan penghapusan data lama bisa dilakukan jauh lebih cepat.\n\nBayangkan tumpukan kwitansi toko selama 5 tahun di satu kardus besar: mencari nota bulan ini pasti lama. Data Partitioning memisahkan kwitansi itu ke dalam map terpisah per bulan, sehingga Anda cukup membuka 1 map saja saat mencari nota bulan ini.',
    coreMechanics: [
      'Horizontal Partitioning: Memecah baris berdasarkan tanggal, wilayah, atau hash.',
      'Vertical Partitioning: Memecah kolom gemuk (mis. blob deskripsi 50KB) ke tabel terpisah.',
      'Partition Pruning: Optimizer database otomatis melewati partisi lama yang tidak cocok dengan `WHERE`.',
    ],
    whenToUse: [
      'Gunakan partisi rentang waktu untuk tabel log, riwayat transaksi, dan analitik di atas 50 juta baris.',
    ],
    whenToAvoid: [
      'Hindari partisi pada tabel kecil (< 10 juta baris) karena menambah kerumitan tanpa manfaat berarti.',
    ],
    tradeoffs: [
      {
        aspect: 'Kemudahan Kelola vs Query Lintas Partisi',
        pros: 'Hapus data lama seketika (`DROP PARTITION`) dan index aktif tetap kecil.',
        cons: 'Query tanpa kunci partisi harus memindai seluruh partisi.',
      },
    ],
    problem:
      'Menghapus metrik lama dengan perintah `DELETE` pada tabel multi-terabyte memicu lonjakan I/O dan membuat database macet.',
    solution:
      'Data metrik dipartisi per hari/jam; menghapus data kedaluwarsa cukup dengan memutus dan menghapus file partisi tersebut dalam milidetik.',
    outcome:
      'Retensi data berjalan tanpa downtime dan dashboard metrik terbaru tetap kencang.',
    steps: {
      'dp-1': {
        shortLabel: 'Partisi Waktu',
        title: 'Partition pruning pada tabel raksasa',
        description:
          'Tabel `events` berisi 2 miliar baris dipecah per bulan. Query bulan Desember otomatis melewati 23 partisi lama dan hanya membaca 1 partisi.',
        keyIdea: 'Partisi menjaga ukuran index tetap mungil dan membuat penghapusan data lama menjadi instan.',
      },
    },
  },
  'database-sharding': {
    title: 'Database Sharding',
    subtitle: 'Memecah database ke banyak server terpisah saat satu mesin sudah mentok CPU, RAM, atau disk.',
    learningObjectives: [
      'Range vs Hash vs Directory Sharding',
      'Memilih Shard Key agar bebas hotspot',
      'Tantangan query lintas shard dan resharding',
    ],
    explanation:
      'Database Sharding adalah teknik membagi dan menyebarkan baris data ke banyak server database yang terpisah (masing-masing disebut shard). Setiap server hanya menyimpan sebagian data dan bekerja secara mandiri, sehingga kapasitas penyimpanan dan kecepatan menulis bisa terus ditambah seiring pertumbuhan pengguna.\n\nJika Partitioning adalah membagi lemari menjadi beberapa laci di dalam satu ruangan, Sharding adalah memindahkan laci-laci itu ke beberapa gedung berbeda. Server 1 menyimpan pengguna A–G, Server 2 menyimpan H–N, dan seterusnya agar beban kerja terbagi rata.',
    coreMechanics: [
      'Hash Sharding: Membagi baris merata lewat `hash(key) % N` agar tidak ada satu shard yang kepenuhan.',
      'Consistent Hashing: Meminimalkan pemindahan data saat jumlah server shard ditambah.',
      'Vitess / Citus: Lapisan perantara yang membuat banyak shard terlihat seperti 1 database.',
    ],
    whenToUse: [
      'Gunakan sharding HANYA setelah upgrade mesin, indexing, caching, dan read replicas tidak lagi cukup.',
    ],
    whenToAvoid: [
      'Jangan sharding terlalu dini — SQL JOIN lintas shard dan transaksi terdistribusi jauh lebih rumit.',
    ],
    tradeoffs: [
      {
        aspect: 'Skala Tulis vs Fleksibilitas Query',
        pros: 'Kapasitas tulis dan penyimpanan tumbuh linear seiring jumlah server.',
        cons: 'Query agregasi ke semua shard lambat dan resharding membutuhkan migrasi besar.',
      },
    ],
    problem:
      'Cluster MySQL tunggal Slack mengalami kemacetan tulis seiring bertambahnya workspace perusahaan dengan ratusan ribu anggota.',
    solution:
      'Slack bermigrasi ke Vitess dan melakukan sharding berdasarkan `workspace_id` sehingga semua channel dan pesan satu perusahaan berada di shard yang sama.',
    outcome:
      'Skalabilitas tulis hampir linear sambil menjaga query di dalam satu workspace tetap cepat.',
    steps: {
      'sh-1': {
        shortLabel: 'Hash Shard',
        title: 'Membagi baris berdasarkan Shard Key',
        description:
          'Saat 1 database mencapai batas 100 ribu tulis/detik, pecah data secara horizontal ke N server shard memakai `hash(user_id) % N`.',
        keyIdea: 'Memilih Shard Key adalah keputusan paling krusial — menggantinya di tengah jalan sangat mahal.',
      },
    },
  },
  'transactions-isolation': {
    title: 'Transactions & Isolation',
    subtitle: 'Mencegah saldo minus dan tiket terjual ganda saat dua pengguna mengubah data yang sama bersamaan.',
    learningObjectives: [
      'Prinsip ACID (Atomicity, Consistency, Isolation, Durability)',
      'Race condition: Dirty Read, Lost Update, Phantom Read',
      'Level isolasi: Read Committed vs Repeatable Read vs Serializable',
    ],
    explanation:
      'Transaksi & Isolasi adalah mekanisme untuk memastikan beberapa perubahan data berjalan sebagai satu kesatuan yang utuh (semua berhasil atau semua dibatalkan), serta mencegah gangguan saat banyak pengguna mengubah data yang sama pada waktu bersamaan.\n\nBayangkan transfer bank: memotong Rp100 ribu dari Rekening A dan menambah Rp100 ribu ke Rekening B harus sukses keduanya atau gagal keduanya, jangan sampai uang hilang di tengah jalan. Isolasi memastikan jika dua orang membeli tiket terakhir di detik yang sama, hanya satu yang berhasil dan yang lain mendapat info habis.',
    coreMechanics: [
      'Atomicity: Semua perintah SQL dalam transaksi berhasil bersama, atau dibatalkan seluruhnya (Rollback).',
      'Read Committed: Mencegah pembacaan data yang belum resmi tersimpan.',
      'Pessimistic Lock (`SELECT FOR UPDATE`) vs Optimistic Lock (cek kolom `version`).',
    ],
    whenToUse: [
      'Selalu gunakan transaksi ACID untuk transfer uang, pengurangan stok, reservasi kursi, dan pembuatan pesanan.',
    ],
    whenToAvoid: [
      'Jangan pernah memanggil API eksternal lambat (seperti kirim email) di dalam transaksi database yang sedang mengunci baris!',
    ],
    tradeoffs: [
      {
        aspect: 'Isolasi Ketat vs Kecepatan',
        pros: 'Isolasi Serializable menghilangkan seluruh celah race condition.',
        cons: 'Isolasi paling ketat bisa memicu antrean lock dan retry saat trafik sangat padat.',
      },
    ],
    problem:
      'Refund, payout, dan charge yang masuk bersamaan ke saldo merchant yang sama berisiko membuat total saldo tidak akurat.',
    solution:
      'Stripe memodelkan saldo sebagai buku besar append-only di dalam transaksi ACID dengan urutan penguncian baris yang ketat.',
    outcome:
      'Akurasi keuangan 100% teraudit meski menerima ribuan panggilan API bersamaan.',
    steps: {
      'ti-1': {
        shortLabel: 'Race Condition',
        title: 'Dua orang membeli 1 tiket terakhir bersamaan',
        description:
          'Tanpa isolasi, Alice dan Bob sama-sama membaca `stok = 1` di milidetik yang sama. Keduanya membayar, dan stok menjadi `-1`!',
        keyIdea: 'Membaca nilai, mengecek di kode aplikasi, lalu menulis ulang tanpa lock selalu memicu Lost Update.',
      },
      'ti-2': {
        shortLabel: 'ACID Lock',
        title: 'Update atomik atau SELECT FOR UPDATE',
        description:
          'Bungkus pengecekan dan pengurangan di dalam transaksi database (`WHERE qty > 0`). Alice berhasil, sementara Bob langsung mendapat status "Sold Out".',
        keyIdea: 'Atomicity menjamin semua-atau-tidak-sama-sekali: jika pembayaran gagal, stok otomatis kembali.',
      },
    },
  },
  'eventual-consistency': {
    title: 'Eventual Consistency',
    subtitle: 'Bagaimana server terdistribusi mencapai kesepakatan tanpa kunci global menggunakan Gossip dan CRDT.',
    learningObjectives: [
      'Konvergensi & anti-entropy',
      'Read-repair dan hinted handoff',
      'Penyelesaian konflik: LWW vs CRDT',
    ],
    explanation:
      'Eventual Consistency adalah model konsistensi pada sistem terdistribusi di mana perubahan data disebarkan ke server salinan secara bertahap (tidak harus langsung serentak pada detik yang sama). Selama tidak ada perubahan baru, semua server pada akhirnya akan memiliki data yang sama persis.\n\nBayangkan papan skor pertandingan yang dicatat oleh 3 panitia di sisi lapangan berbeda. Saat ada gol, panitia A langsung mencatatnya lalu memberi tahu panitia B dan C beberapa detik kemudian. Selama beberapa detik angkanya mungkin berbeda tipis, tetapi pada akhirnya semua papan akan menunjukkan skor yang sama.',
    coreMechanics: [
      'Gossip Protocol: Node saling bertukar ringkasan perubahan secara periodik dengan node acak.',
      'Read-Repair: Jika saat membaca terdeteksi satu replika tertinggal, sistem langsung memperbaruinya di latar belakang.',
      'CRDTs: Struktur data khusus yang bisa digabung dari urutan mana pun tanpa konflik.',
    ],
    whenToUse: [
      'Cocok untuk jumlah like, jumlah tayangan, propagasi DNS, keranjang belanja, dan profil pengguna multi-region.',
    ],
    whenToAvoid: [
      'Hindari untuk saldo rekening bank, pendaftaran username unik, atau pemesanan kursi konser.',
    ],
    tradeoffs: [
      {
        aspect: 'Latensi vs Keterlambatan Sinkron',
        pros: 'Kecepatan tulis sangat tinggi dan tetap aktif di banyak wilayah sekaligus.',
        cons: 'Pembaca sesekali bisa melihat data yang sedikit tertinggal beberapa milidetik.',
      },
    ],
    problem:
      'Banyak pengguna yang mengedit desain atau penghitung yang sama saat offline akan saling menimpa jika hanya memakai aturan pemenang terakhir.',
    solution:
      'Struktur data CRDT memastikan pembaruan bersamaan dari perangkat mana pun selalu bergabung menjadi hasil akhir yang konsisten.',
    outcome:
      'Kolaborasi multi-region dan dukungan offline berjalan mulus tanpa kunci pusat.',
    steps: {
      'ec-1': {
        shortLabel: 'Konvergen',
        title: 'Gossip asinkron & read-repair',
        description:
          'Tulisan masuk ke Replika A dan langsung membalas `200 OK` dalam 2 ms. Replika A menyebarkan pembaruan ke B dan C di latar belakang hingga semua sama.',
        keyIdea: 'Eventual consistency menjamin jika tidak ada tulisan baru lagi, semua replika pasti akan menyatu ke nilai yang sama.',
      },
    },
  },
};
