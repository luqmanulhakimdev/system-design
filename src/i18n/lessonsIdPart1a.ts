import type { LessonTranslation } from './types';

export const LESSONS_ID_PART1: Record<string, LessonTranslation> = {
  'latency-throughput': {
    title: 'Latency & Throughput',
    subtitle: 'Seberapa cepat 1 permintaan selesai vs berapa banyak permintaan yang bisa ditangani sekaligus.',
    learningObjectives: [
      'Bedanya Latency (kecepatan) dan Throughput (kapasitas)',
      'Mengapa trafik tinggi bikin antrean melambat',
      'Mengukur P50, P95, dan P99 tail latency',
    ],
    explanation:
      'Latency adalah waktu yang dibutuhkan untuk menyelesaikan satu permintaan dari awal dikirim hingga respons diterima (biasanya dalam milidetik), sedangkan Throughput adalah jumlah total permintaan yang berhasil diproses sistem dalam satu detik. Jika antrean permintaan menumpuk melebihi kapasitas server, waktu tunggu tiap pengguna akan melonjak drastis.\n\nBayangkan sebuah kedai kopi: Latency adalah waktu membuat 1 gelas kopi dari pesan sampai jadi (misalnya 2 menit). Throughput adalah berapa banyak gelas kopi yang bisa dibuat per jam (misalnya 120 gelas). Jika 50 orang datang bersamaan padahal baristanya cuma 1, membuat kopi tetap butuh 2 menit, tetapi waktu tunggu Anda membengkak jadi 30 menit.',
    coreMechanics: [
      'Latency: Waktu tempuh satu permintaan dari dikirim sampai jawabannya kembali.',
      'Throughput (RPS / QPS): Jumlah total permintaan yang berhasil diselesaikan per detik.',
      'Persentil (P50, P95, P99): P99 = 200 ms artinya 99 dari 100 pengguna selesai di bawah 200 ms.',
    ],
    whenToUse: [
      'Utamakan Latency rendah untuk interaksi langsung pengguna (login, pencarian, buka halaman).',
      'Utamakan Throughput tinggi untuk proses latar belakang (kirim 1 juta email, olah video).',
    ],
    whenToAvoid: [
      'Jangan hanya melihat "rata-rata latency" di dashboard — 1% pengguna yang menunggu 10 detik bisa membatalkan transaksi.',
    ],
    tradeoffs: [
      {
        aspect: 'Batching vs Kecepatan',
        pros: 'Menggabungkan 100 insert database sekaligus menaikkan throughput secara drastis.',
        cons: 'Menunggu antrean penuh menambah jeda (latency) bagi item pertama.',
      },
    ],
    problem:
      'Satu pencarian Google menyebar ke 100+ server. Jika 1 server saja melambat (karena garbage collection atau beban berlebih), seluruh halaman pencarian harus menunggu server paling lambat tersebut.',
    solution:
      'Google memakai teknik "Hedged Requests": jika server pertama tidak membalas dalam 10 ms, permintaan yang sama dikirim ke server cadangan dan diambil yang paling cepat membalas.',
    outcome:
      'Memangkas P99 tail latency hingga lebih dari 50% hanya dengan tambahan ~2% trafik backend.',
    steps: {
      'lt-1': {
        shortLabel: '1 Mobil',
        title: 'Latency = waktu tempuh untuk 1 permintaan',
        description:
          'Bayangkan jalan tol. Latency adalah berapa menit 1 mobil sampai ke tujuan (mis. 20 ms). Throughput adalah berapa banyak mobil yang melewati gerbang tol per detik.',
        keyIdea: 'Jalan yang cepat (latency rendah) bisa tetap sempit (1 jalur), dan jalan lebar (throughput tinggi) bisa tetap lama jika jaraknya jauh.',
      },
      'lt-2': {
        shortLabel: 'Macet',
        title: 'Saat kapasitas penuh, latency melonjak',
        description:
          'Saat 20.000 pengguna datang bersamaan ke 1 jalur server, permintaan menumpuk di antrean. Proses aslinya cuma 20 ms, tapi antreannya menambah 1.500 ms!',
        keyIdea: 'Selalu pantau P95 dan P99 latency (5% dan 1% pengguna paling lambat), bukan rata-rata — angka rata-rata menyembunyikan kemacetan.',
      },
    },
  },
  'client-server-dns': {
    title: 'Client-Server & Resolusi DNS',
    subtitle: 'Bagaimana browser menemukan alamat server Anda di seluruh dunia dalam waktu kurang dari 50 milidetik.',
    learningObjectives: [
      'Resolusi DNS bertingkat & caching TTL',
      'Handshake TCP & terminasi TLS',
      'Alur Reverse Proxy ke server aplikasi',
    ],
    explanation:
      'Arsitektur Client-Server & DNS adalah alur dasar bagaimana perangkat pengguna (client) menemukan dan menghubungi server di internet. Pertama, DNS menerjemahkan nama domain yang mudah dibaca manusia (seperti tokoku.com) menjadi alamat IP server, lalu browser membuka koneksi aman (HTTPS/TLS) dan mengirim permintaan ke server.\n\nBayangkan DNS seperti buku kontak di HP Anda: Anda mengetik nama "tokoku.com", lalu DNS mencarikan nomor IP aslinya (seperti 104.18.22.41) agar browser tahu harus menghubungi server yang mana sebelum membuka koneksi aman.',
    coreMechanics: [
      'DNS Bertingkat: Cache Browser -> Cache OS -> Resolver ISP -> Root -> TLD (.com) -> Authoritative NS.',
      'Anycast Routing: Banyak server global memakai IP yang sama; pengguna otomatis diarahkan ke lokasi terdekat.',
      'Connection Pooling: Proxy menjaga koneksi tetap hangat ke server utama agar tidak perlu handshake berulang kali.',
    ],
    whenToUse: [
      'Gunakan TTL DNS rendah (30–60 detik) jika mengandalkan DNS untuk perpindahan server darurat.',
      'Gunakan Anycast + terminasi TLS di edge untuk aplikasi publik dengan pengguna global.',
    ],
    whenToAvoid: [
      'Jangan hanya mengandalkan DNS round-robin untuk failover instan — sebagian ISP mengabaikan TTL pendek.',
    ],
    tradeoffs: [
      {
        aspect: 'Durasi TTL DNS',
        pros: 'TTL tinggi (1 jam+) mengurangi beban query DNS dan mempercepat akses awal.',
        cons: 'TTL tinggi memperlambat perpindahan trafik saat server utama bermasalah.',
      },
    ],
    problem:
      'Server DNS dan TLS yang terpusat di satu negara menambah jeda 100–300 ms bagi pengguna yang tinggal jauh dari pusat data.',
    solution:
      'Cloudflare mengakhiri koneksi DNS dan TLS 1.3 di 330+ kota terdekat pengguna, lalu meneruskan trafik lewat jalur internal yang sudah dioptimalkan.',
    outcome:
      'Memangkas waktu buka koneksi lebih dari 60% secara global sekaligus menahan serangan DDoS di edge.',
    steps: {
      'csd-1': {
        shortLabel: 'Cek DNS',
        title: 'Menerjemahkan nama domain ke alamat IP',
        description:
          'Sebelum mengambil halaman web, browser bertanya ke DNS untuk mengubah `api.shop.com` menjadi alamat IP. Jika sudah ada di cache, prosesnya selesai kurang dari 2 ms.',
        keyIdea: 'TTL DNS menyeimbangkan antara kecepatan failover (TTL kecil) dan kecepatan akses (TTL besar).',
      },
      'csd-2': {
        shortLabel: 'TLS & Origin',
        title: 'Terminasi TLS & routing ke server utama',
        description:
          'Browser membuka koneksi HTTPS terenkripsi ke Edge Proxy. Proxy membuka enkripsi di depan lalu meneruskan permintaan ke server aplikasi lewat koneksi internal yang sudah hangat.',
        keyIdea: 'Membuka enkripsi TLS di edge menghemat beban CPU server aplikasi utama.',
      },
    },
  },
  'cap-theorem': {
    title: 'Teorema CAP & Konsistensi',
    subtitle: 'Mengapa database terdistribusi harus memilih antara data selalu sama (C) atau selalu bisa diakses (A) saat jaringan putus.',
    learningObjectives: [
      'Consistency, Availability, dan Partition Tolerance',
      'Perilaku CP vs AP saat jaringan terbelah',
      'PACELC: memilih latensi vs konsistensi saat normal',
    ],
    explanation:
      'CAP theorem (juga dikenal sebagai Teorema Brewer) adalah prinsip dalam sistem terdistribusi yang menyatakan bahwa sebuah penyimpanan data terdistribusi hanya dapat menjamin paling banyak dua dari tiga sifat berikut secara bersamaan: Consistency (Konsistensi), Availability (Ketersediaan), dan Partition Tolerance (Toleransi Partisi).\n\nBayangkan dua kasir toko yang mencatat stok barang di buku masing-masing, lalu kabel telepon di antara mereka putus (Partition). Jika memilih Consistency (CP), mereka berhenti menjual sementara agar stok tidak salah hitung. Jika memilih Availability (AP), keduanya tetap melayani pembeli dan mencocokkan catatan nanti setelah jaringan tersambung kembali.',
    coreMechanics: [
      'Quorum Consensus (Raft/Paxos): Wajibkan W + R > N node sepakat agar pembacaan selalu melihat data terbaru (CP).',
      'Eventual Consistency & Gossip: Node menerima tulisan secara lokal lalu bertukar perubahan di latar belakang (AP).',
      'PACELC: Bahkan saat jaringan normal, sistem tetap menukar Latensi (L) dengan Konsistensi (C).',
    ],
    whenToUse: [
      'Pilih CP (PostgreSQL, etcd, Spanner) untuk saldo bank, stok tiket, dan lock terdistribusi.',
      'Pilih AP (Cassandra, DynamoDB) untuk keranjang belanja, feed media sosial, dan log aktivitas.',
    ],
    whenToAvoid: [
      'Hindari AP untuk pengecekan saldo keuangan — penulisan bersamaan bisa menimpa transaksi debit.',
    ],
    tradeoffs: [
      {
        aspect: 'CP vs AP',
        pros: 'CP mencegah data bentrok dan pembacaan data basi.',
        cons: 'CP mengorbankan ketersediaan saat koneksi antar zona terputus.',
      },
    ],
    problem:
      'Saat Prime Day, Amazon tidak boleh menolak pembeli yang memasukkan barang ke keranjang belanja meski koneksi antar data center terganggu.',
    solution:
      'Amazon merancang Dynamo berbasis AP untuk keranjang belanja (selalu bisa ditulis + penggabungan konflik), lalu memakai konsistensi ketat (CP) saat pembayaran akhir.',
    outcome:
      'Nol transaksi keranjang yang hilang saat gangguan jaringan sambil menjaga akurasi pembayaran.',
    steps: {
      'cap-1': {
        shortLabel: 'Normal',
        title: 'Saat jaringan sehat: C dan A sama-sama jalan',
        description:
          'Saat kabel antara Node A dan Node B normal, data baru langsung disalin ke kedua node. Semua pembaca melihat data terbaru dan semua node merespons.',
        keyIdea: 'CAP baru memaksa kita memilih saat terjadi gangguan jaringan (Partition).',
      },
      'cap-2': {
        shortLabel: 'Pilih CP',
        title: 'Jaringan putus: CP menolak baca/tulis basi',
        description:
          'Kabel antara Node A dan B putus. Pada sistem CP (seperti etcd atau Postgres kuorum), sisi minoritas menolak transaksi agar tidak terjadi data ganda yang bentrok.',
        keyIdea: 'Pilih CP untuk saldo keuangan dan stok terbatas di mana data basi berakibat fatal.',
      },
      'cap-3': {
        shortLabel: 'Pilih AP',
        title: 'Jaringan putus: AP tetap jalan, sinkron belakangan',
        description:
          'Pada sistem AP (seperti Cassandra atau DynamoDB), kedua sisi tetap menerima tulisan. Setelah jaringan pulih, konflik digabung dengan aturan Last-Write-Wins atau CRDT.',
        keyIdea: 'Pilih AP untuk keranjang belanja dan feed sosial di mana uptime lebih penting daripada sinkron instan.',
      },
    },
  },
  scalability: {
    title: 'Skalabilitas: Vertikal vs Horizontal',
    subtitle: 'Bertumbuh dari 100 hingga 10 juta pengguna: kapan upgrade mesin vs menambah jumlah mesin.',
    learningObjectives: [
      'Batas Scaling Vertikal (Scale Up)',
      'Scaling Horizontal (Scale Out) dengan server stateless',
      'Pemicu auto-scaling (CPU, RPS, kedalaman antrean)',
    ],
    explanation:
      'Skalabilitas adalah kemampuan sistem untuk menangani peningkatan jumlah pengguna atau beban kerja tanpa menjadi lambat atau macet. Ada dua cara utama: Vertical Scaling (memperbesar kapasitas CPU/RAM pada satu server) dan Horizontal Scaling (menambah jumlah server yang bekerja bersamaan).\n\nBayangkan bisnis katering yang makin ramai. Vertical Scaling seperti mengganti kompor kecil menjadi kompor raksasa — praktis, tapi ada batas ukuran maksimalnya. Horizontal Scaling seperti menambah 10 kompor standar dan 10 koki — kapasitas bisa terus ditambah sesuai pesanan, dan jika 1 kompor rusak, yang lain tetap jalan.',
    coreMechanics: [
      'Stateless Compute: Simpan sesi di Redis dan file di S3 agar server apa pun bisa melayani pengguna mana pun.',
      'Auto-Scaling: Tambah server otomatis saat CPU, latensi, atau antrean melewati ambang batas.',
    ],
    whenToUse: [
      'Gunakan Scale Up (Vertikal) untuk database di tahap awal agar arsitektur tetap sederhana.',
      'Gunakan Scale Out (Horizontal) untuk server aplikasi web, worker latar belakang, dan cache.',
    ],
    whenToAvoid: [
      'Jangan auto-scale puluhan pod aplikasi tanpa connection pooler (seperti PgBouncer) — koneksi database bisa langsung habis.',
    ],
    tradeoffs: [
      {
        aspect: 'Vertikal vs Horizontal',
        pros: 'Vertikal: nol perubahan kode. Horizontal: tahan banting dan kapasitas nyaris tak terbatas.',
        cons: 'Vertikal: biaya hardware mahal secara eksponensial dan rawan Single Point of Failure.',
      },
    ],
    problem:
      'Trafik pemesanan penginapan melonjak tajam secara tiba-tiba saat musim liburan panjang.',
    solution:
      'Airbnb menjalankan microservice stateless di Kubernetes dengan auto-scaler berbasis CPU/antrean serta connection pooling ke database.',
    outcome:
      'Mampu menahan lonjakan trafik 10x otomatis dan mengecilkan kapasitas di malam hari untuk hemat biaya.',
    steps: {
      'sc-1': {
        shortLabel: 'Scale Up',
        title: 'Scaling Vertikal (Upgrade Mesin)',
        description:
          'Cara paling mudah: naikkan spesifikasi 1 server dari 2 vCPU ke 64 vCPU. Tidak perlu ubah kode, tapi ada batas maksimal hardware dan risiko mati total jika mesin rusak.',
        keyIdea: 'Scaling vertikal memberi kesederhanaan di awal, namun tidak bisa tumbuh selamanya.',
      },
      'sc-2': {
        shortLabel: 'Scale Out',
        title: 'Scaling Horizontal (Tambah Mesin)',
        description:
          'Jalankan banyak server kecil yang stateless di belakang Load Balancer. Saat trafik naik, sistem otomatis menambah server baru dalam hitungan detik.',
        keyIdea: 'Scaling horizontal mewajibkan server aplikasi bebas dari data lokal (pindahkan sesi ke Redis, file ke S3).',
      },
    },
  },
  'stateless-services': {
    title: 'Stateless Services',
    subtitle: 'Mengapa menyimpan sesi di RAM server aplikasi menghambat scaling, dan cara memindahkannya ke luar.',
    learningObjectives: [
      'Perbedaan memori server Stateful vs Stateless',
      'Memindahkan sesi login ke Redis & file ke S3',
      'Deploy tanpa downtime dan auto-scaling mulus',
    ],
    explanation:
      'Stateless Service adalah layanan yang tidak menyimpan data sesi pengguna atau file sementara di dalam memori server itu sendiri. Semua data penting disimpan di penyimpanan terpusat di luar server (seperti Redis atau database), sehingga permintaan pengguna bisa ditangani oleh server mana saja secara bergantian.\n\nBayangkan kasir restoran cepat saji yang mencatat pesanan di layar dapur bersama, bukan di ingatannya sendiri. Jika kasir itu istirahat dan diganti kasir lain, pelanggan tetap mendapat makanannya dengan benar karena catatannya tersimpan di luar diri kasir.',
    coreMechanics: [
      'Externalized Sessions: Simpan sesi login di Redis atau token JWT, bukan di RAM lokal server.',
      'Externalized Files: Simpan foto/dokumen ke Object Storage (S3/R2), bukan folder lokal server.',
    ],
    whenToUse: [
      'Terapkan pola stateless untuk hampir semua REST/GraphQL API, backend web, dan serverless function.',
    ],
    whenToAvoid: [
      'State di memori hanya cocok untuk kebutuhan khusus seperti room game multiplayer atau WebSocket gateway (itupun tetap dibantu Redis).',
    ],
    tradeoffs: [
      {
        aspect: 'Hop Jaringan untuk State',
        pros: 'Scaling horizontal instan dan rolling deploy tanpa memutus sesi pengguna.',
        cons: 'Membaca sesi dari Redis menambah jeda jaringan ~0,5 ms dibanding RAM lokal.',
      },
    ],
    problem:
      'Dengan ribuan server yang hidup-mati tiap jam di AWS, menyimpan sesi di satu server membuat pengguna sering ter-logout mendadak.',
    solution:
      'Netflix membuat seluruh API server benar-benar stateless dan menyimpan status pemutaran film di cache terdistribusi (EVCache) & Cassandra.',
    outcome:
      'Server bisa dimatikan atau ditambah kapan saja tanpa mengganggu satu pun pengguna yang sedang menonton.',
    steps: {
      'ss-1': {
        shortLabel: 'Jebakan Stateful',
        title: 'Mengapa simpan sesi di RAM server itu bermasalah',
        description:
          'Jika Server 1 menyimpan status login di RAM lokalnya, lalu klik berikutnya masuk ke Server 2, Server 2 tidak mengenali pengguna tersebut dan langsung memaksanya login ulang!',
        keyIdea: 'Server stateful sulit di-restart atau di-autoscale tanpa mengganggu pengguna aktif.',
      },
      'ss-2': {
        shortLabel: 'Stateless',
        title: 'Simpan state di Redis & Object Storage',
        description:
          'Pindahkan sesi login ke Redis bersama dan file ke S3. Kini server mana pun bisa melayani permintaan siapa pun, dan Anda bebas menambah/mematikan server.',
        keyIdea: 'Perlakukan server aplikasi seperti bola lampu yang mudah diganti — jangan simpan data berharga di dalamnya.',
      },
    },
  },
  'load-balancing': {
    title: 'Load Balancing & Health Check',
    subtitle: 'Membagi trafik ke banyak server secara merata dan otomatis menyingkirkan server yang mati.',
    learningObjectives: [
      'Load Balancer L4 (TCP) vs L7 (HTTP)',
      'Algoritma Round Robin, Least Connections, dan Consistent Hashing',
      'Health check aktif & graceful draining saat deploy',
    ],
    explanation:
      'Load Balancer adalah komponen penyeimbang beban yang duduk di depan kumpulan server dan membagi lalu lintas permintaan pengguna secara merata ke server-server yang sehat. Jika ada satu server yang mati atau terlalu sibuk, Load Balancer otomatis mengalihkan permintaan ke server lain.\n\nBayangkan pintu masuk bank dengan 5 loket teller dan 1 satpam pengatur antrean. Satpam (Load Balancer) mengarahkan nasabah ke loket yang paling kosong. Jika Loket 2 tiba-tiba tutup, satpam langsung berhenti mengarahkan nasabah ke sana agar tidak ada yang mengantre sia-sia.',
    coreMechanics: [
      'L4 Load Balancing: Mengarahkan paket berdasarkan IP & port TCP/UDP (sangat cepat, mis. AWS NLB).',
      'L7 Load Balancing: Membaca path URL, header HTTP, dan cookie untuk routing cerdas (mis. NGINX, Envoy, ALB).',
      'Connection Draining: Saat update aplikasi, hentikan trafik baru ke server lama tapi biarkan transaksi yang sedang berjalan selesai dulu.',
    ],
    whenToUse: [
      'Selalu pasang Load Balancer begitu Anda menjalankan 2 atau lebih server demi ketersediaan tinggi.',
    ],
    whenToAvoid: [
      'Jangan simpan sesi di memori lokal server di belakang Load Balancer — pastikan server stateless.',
    ],
    tradeoffs: [
      {
        aspect: 'L4 vs L7',
        pros: 'L4 mampu memproses jutaan paket per detik dengan CPU minimal.',
        cons: 'L4 tidak bisa membaca path URL `/api` atau header JWT.',
      },
    ],
    problem:
      'Algoritma Round Robin biasa tetap mengirim trafik yang sama rata ke server yang sedang melambat, sehingga memicu lonjakan latensi.',
    solution:
      'Netflix menerapkan Power-of-Two-Choices (P2C) + EWMA: pilih 2 server acak lalu kirim ke server yang latensi aktifnya paling rendah.',
    outcome:
      'Memangkas P99 tail latency sebesar 40% di jam sibuk tanpa menambah jumlah server.',
    steps: {
      'lb-1': {
        shortLabel: 'Bagi Beban',
        title: 'Membagi trafik ke seluruh worker',
        description:
          'Satu server punya batas koneksi. Load Balancer berdiri di depan kumpulan server dan membagi request memakai Round Robin atau Least Connections.',
        keyIdea: 'Least Connections lebih unggul dari Round Robin saat durasi tiap request sangat bervariasi.',
      },
      'lb-2': {
        shortLabel: 'Health Check',
        title: 'Menyingkirkan server yang rusak otomatis',
        description:
          'Load Balancer mengecek `/healthz` tiap 5 detik. Begitu Server 2 tidak merespons, ia langsung dikeluarkan dari daftar agar pengguna tidak mendapat error 502.',
        keyIdea: 'Pisahkan `/livez` (apakah proses hidup?) dari `/readyz` (apakah siap menerima trafik?).',
      },
    },
  },
  'caching-cdn': {
    title: 'Strategi Caching & Cache Stampede',
    subtitle: 'Melayani pembacaan data panas dalam sub-milidetik dan melindungi database dari serbuan serentak.',
    learningObjectives: [
      'Pola Cache-Aside vs Write-Through vs Write-Behind',
      'Mencegah Cache Stampede (Thundering Herd)',
      'Mengatur TTL dan invalidasi cache dengan aman',
    ],
    explanation:
      'Caching adalah teknik menyimpan salinan data yang sering diakses di memori berkecepatan tinggi (seperti Redis atau Memcached) agar aplikasi tidak perlu selalu mengambil data dari database yang lebih lambat. Dengan caching, waktu respons menjadi jauh lebih cepat dan beban database berkurang drastis.\n\nBayangkan Anda sedang belajar di meja: daripada bolak-balik ke rak perpustakaan setiap kali butuh rumus yang sama, Anda menempelkan catatan rumus itu di meja kerja. Jika catatannya belum ada di meja, barulah Anda mengambilnya dari rak lalu menyalinnya ke meja.',
    coreMechanics: [
      'Cache-Aside: Aplikasi cek Redis dulu; jika miss, ambil dari DB lalu simpan ke Redis dengan TTL.',
      'Write-Through: Setiap tulisan langsung memperbarui Cache dan DB bersamaan (data selalu segar, tulis sedikit lebih lambat).',
      'Single-Flight Coalescing: Jika 5.000 orang meminta data kadaluarsa yang sama bersamaan, hanya 1 request yang boleh bertanya ke DB.',
    ],
    whenToUse: [
      'Gunakan cache untuk data yang jauh lebih sering dibaca daripada diubah (rasio baca:tulis 10:1+).',
    ],
    whenToAvoid: [
      'Hindari caching saldo keuangan yang berubah tiap detik atau data yang jarang diakses ulang (hit ratio < 50%).',
    ],
    tradeoffs: [
      {
        aspect: 'Invalidasi vs TTL',
        pros: 'Menghapus cache saat data diubah menjaga data selalu akurat.',
        cons: 'Mengandalkan TTL lebih sederhana dan otomatis pulih jika event invalidasi gagal.',
      },
    ],
    problem:
      'Saat server Discord beranggota 100 ribu orang ramai dibuka bersamaan, ribuan permintaan identik langsung menghantam ScyllaDB sekaligus.',
    solution:
      'Discord memasang layanan Rust dengan Single-Flight Request Coalescing di depan database sehingga permintaan identik berbagi 1 query yang sama.',
    outcome:
      'Menghilangkan kegagalan berantai pada partisi panas dan menjaga latensi baca tetap datar.',
    steps: {
      'cc-1': {
        shortLabel: 'Cache-Aside',
        title: 'Cache-Aside (Lazy Loading)',
        description:
          'Aplikasi mengecek Redis dulu. Jika ketemu (hit), balas dalam < 1 ms. Jika tidak (miss), ambil dari Postgres, simpan ke Redis dengan TTL, lalu kembalikan ke user.',
        keyIdea: 'Cache-Aside hanya menyimpan data yang benar-benar sering diminta sehingga hemat memori RAM.',
      },
      'cc-2': {
        shortLabel: 'Stampede',
        title: 'Thundering Herd saat cache habis masa berlakunya',
        description:
          'Saat cache profil artis viral kedaluwarsa tepat jam 12:00, 5.000 request masuk bersamaan dan semuanya menghantam Postgres untuk query yang sama.',
        keyIdea: 'Gunakan Single-Flight Coalescing (atau TTL acak/jitter) agar hanya 1 request yang menyentuh DB.',
      },
    },
  },
  cdn: {
    title: 'CDN (Content Delivery Network)',
    subtitle: 'Menyajikan gambar, video, dan aset statis dari ratusan Edge Server terdekat dengan pengguna.',
    learningObjectives: [
      'Push CDN vs Pull CDN',
      'Header Cache-Control & cache busting',
      'Origin Shield untuk melindungi server utama',
    ],
    explanation:
      'Content Delivery Network (CDN) adalah jaringan server yang tersebar di berbagai lokasi geografis untuk menyimpan salinan aset statis (seperti gambar, video, dan file web) sedekat mungkin dengan pengguna. Tujuannya agar pengguna tidak perlu mengambil data dari server pusat yang jauh, sehingga halaman terbuka jauh lebih cepat.\n\nBayangkan pabriknya ada di Amerika, tetapi pembelinya di Jakarta. Jika setiap paket dikirim dari Amerika, pengirimannya pasti lama. CDN menaruh cabang gudang kecil di Jakarta dan Singapura sehingga warga Jakarta bisa langsung menerima barang dalam hitungan milidetik.',
    coreMechanics: [
      'Pull CDN: Edge mengambil file dari Origin saat pertama kali diminta, lalu menyimpannya sesuai header `Cache-Control`.',
      'Cache Busting: Menambahkan hash di nama file (`app.8f3a1c.js`) agar file aman di-cache selama 1 tahun penuh.',
      'Origin Shield: Cache tingkat menengah yang menyatukan miss dari 100 edge menjadi 1 permintaan ke origin.',
    ],
    whenToUse: [
      'Wajib digunakan untuk semua aplikasi web yang menyajikan file JS/CSS, gambar, font, video, dan API publik yang bisa di-cache.',
    ],
    whenToAvoid: [
      'Jangan pernah men-cache data pribadi pengguna (`Authorization` / cookie) di CDN publik tanpa pengaturan header yang ketat.',
    ],
    tradeoffs: [
      {
        aspect: 'TTL Panjang vs Kebaruan File',
        pros: 'TTL panjang memaksimalkan cache hit dan menghemat bandwidth server utama.',
        cons: 'Mengubah file tanpa ganti nama memerlukan proses purge cache manual.',
      },
    ],
    problem:
      'Mengirim video 4K ke 250 juta pelanggan melewati jalur internet publik biasa memicu buffering parah dan biaya bandwidth raksasa.',
    solution:
      'Netflix menempatkan server cache Open Connect langsung di dalam jaringan ISP lokal dan mengisi film populer saat tengah malam.',
    outcome:
      'Lebih dari 95% trafik video dilayani dari dalam jaringan ISP pengguna sendiri dengan buffering nyaris nol.',
    steps: {
      'cdn-1': {
        shortLabel: 'Edge Hit',
        title: 'Melayani pengguna dari kota terdekat',
        description:
          'Pengguna di Jakarta meminta `hero.webp`. Alih-alih menempuh 15.000 km ke server AS (220 ms), request langsung dilayani Edge PoP Jakarta dalam 12 ms.',
        keyIdea: 'CDN memangkas latensi dengan mematuhi hukum fisika — dekatkan file ke lokasi pengguna.',
      },
    },
  },
};
