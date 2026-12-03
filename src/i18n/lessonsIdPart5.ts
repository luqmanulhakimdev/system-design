import type { LessonTranslation } from './types';

export const LESSONS_ID_PART5: Record<string, LessonTranslation> = {
  sdk: {
    title: 'SDK (Software Development Kit)',
    subtitle: 'Membungkus API, tipe data, autentikasi, dan retry ber-jitter ke dalam library client yang nyaman dipakai.',
    learningObjectives: [
      'API vs SDK: mengapa HTTP mentah rawan salah pakai',
      'Timeout, retry, idempotency key, dan TypeScript types bawaan',
      'Semantic Versioning (SemVer) & kompatibilitas mundur',
    ],
    explanation:
      'Software Development Kit (SDK) adalah paket kode siap pakai untuk bahasa pemrograman tertentu yang membungkus panggilan API mentah menjadi fungsi-fungsi yang mudah dipanggil, lengkap dengan pengaman seperti timeout, retry otomatis, dan tanda tangan keamanan.\n\nBayangkan SDK seperti makanan siap saji dibanding membeli bumbu mentah: API memberi Anda akses mentah lewat HTTP, sedangkan SDK memberi satu tombol praktis yang sudah dilengkapi pengaman otomatis.',
    coreMechanics: [
      'DX Ergonomis: Input/output bertipe lengkap, autocomplete IDE, dan kelas error yang jelas (`RateLimitError`).',
      'Ketahanan Bawaan: Otomatis membuat `Idempotency-Key`, keep-alive, dan Full Jitter retry.',
      'Disiplin SemVer: Jangan pernah merusak signature fungsi lama di rilis minor/patch.',
    ],
    whenToUse: [
      'Terbitkan SDK resmi (TypeScript, Python, Go) saat API Anda dipakai oleh developer eksternal atau banyak tim internal.',
    ],
    whenToAvoid: [
      'Jangan pernah menanamkan secret admin key di dalam SDK frontend/mobile — client hanya boleh memakai public key.',
    ],
    tradeoffs: [
      {
        aspect: 'Biaya Rawat vs Adopsi Developer',
        pros: 'Memangkas waktu integrasi developer dari berhari-hari menjadi hitungan menit.',
        cons: 'Merawat SDK di 5 bahasa menambah beban rilis — manfaatkan codegen dari skema OpenAPI.',
      },
    ],
    problem:
      'Developer yang memanggil HTTP mentah sering lupa memasang timeout, idempotency key, atau verifikasi HMAC webhook.',
    solution:
      'Stripe menyediakan SDK resmi yang otomatis membuat idempotency key, me-retry gangguan jaringan dengan aman, dan menyediakan `webhooks.constructEvent()`.',
    outcome:
      'Menjadi standar emas pengalaman developer (DX) dan menekan bug integrasi secara drastis.',
    steps: {
      'sdk-1': {
        shortLabel: 'Wrapper SDK',
        title: 'Menyembunyikan kerumitan jaringan di balik 1 method rapi',
        description:
          'Alih-alih tiap developer menulis `fetch()`, header auth, timeout, dan backoff manual, SDK menyediakan `sdk.createCharge(...)` yang sudah aman.',
        keyIdea: 'SDK yang baik menanamkan praktik terbaik (timeout, retry, idempotency) otomatis agar pemanggil tidak salah pakai.',
      },
    },
  },
  dlq: {
    title: 'DLQ (Dead-Letter Queue)',
    subtitle: 'Mengisolasi pesan "racun" (poison pill) yang terus gagal agar tugas lain tidak ikut macet.',
    learningObjectives: [
      'Bagaimana pesan rusak memicu crash berulang tanpa henti',
      'MaxReceiveCount -> rute otomatis ke Dead-Letter Queue',
      'Inspeksi, perbaikan, dan replay (redrive) pesan DLQ',
    ],
    explanation:
      'Dead-Letter Queue (DLQ) adalah antrean penampungan khusus untuk menaruh pesan yang terus-menerus gagal diproses setelah beberapa kali percobaan. Tujuannya agar satu pesan yang rusak tidak menyumbat antrean utama dan menghentikan pesan lain yang sehat.\n\nBayangkan DLQ seperti meja "Masalah Bagasi" di bandara: jika satu koper memiliki barcode robek yang membuat mesin pemindai macet 3 kali berturut-turut, petugas menarik koper itu ke meja inspeksi khusus agar 5.000 koper lainnya tetap berjalan lancar.',
    coreMechanics: [
      'Redrive Policy: Atur `maxReceiveCount: 3` di antrean utama.',
      'Alert saat DLQ > 0: Setiap pesan yang masuk ke DLQ wajib memicu notifikasi ke Slack/Ops.',
      'DLQ Redrive (Replay): Setelah bug diperbaiki, putar ulang pesan dari DLQ kembali ke antrean utama.',
    ],
    whenToUse: [
      'Selalu pasangkan DLQ pada setiap message queue dan event consumer di produksi.',
    ],
    whenToAvoid: [
      'Jangan pernah memasang retry tanpa batas tanpa DLQ — satu payload rusak bisa melumpuhkan seluruh worker Anda.',
    ],
    tradeoffs: [
      {
        aspect: 'Urutan vs Isolasi',
        pros: 'Mencegah penyumbatan antrean utama dan menyimpan payload gagal untuk diinvestigasi.',
        cons: 'Pada stream FIFO ketat (seperti partisi Kafka), memindahkan 1 pesan ke DLQ dapat memutus urutan ketat untuk key tersebut.',
      },
    ],
    problem:
      'Bug Unicode langka di worker sinkronisasi pesanan membuat pod crash berulang kali pada 5 pesan yang sama dan membakar 100% CPU.',
    solution:
      'Pesan yang gagal 5 kali otomatis dipindahkan ke SQS DLQ sehingga pesanan sehat tetap lancar, lalu engineer memperbaiki parser dan me-replay 5 pesan tersebut.',
    outcome:
      'Nol pesanan hilang dan pemulihan cepat tanpa operasi database manual.',
    steps: {
      'dlq-1': {
        shortLabel: 'Karantina',
        title: 'Mengkarantina tugas yang gagal setelah N kali retry',
        description:
          'JSON rusak membuat worker crash 3 kali. Broker memindahkannya ke DLQ dan mengirim alert agar antrean utama tetap lancar.',
        keyIdea: 'DLQ mengubah loop crash fatal menjadi jalur karantina yang bisa diperiksa dan diputar ulang.',
      },
    },
  },
  'event-driven': {
    title: 'Event-Driven Architecture (EDA)',
    subtitle: 'Membangun sistem yang bereaksi terhadap event domain secara asinkron, bukan rantai RPC sinkron.',
    learningObjectives: [
      'Command (Lakukan X) vs Event (X telah terjadi)',
      'Event Notification vs Event-Carried State Transfer vs Event Sourcing',
      'CQRS (memisahkan model tulis dari proyeksi baca)',
    ],
    explanation:
      'Event-Driven Architecture (EDA) adalah gaya arsitektur di mana layanan-layanan saling berinteraksi dengan mengirimkan dan merespons peristiwa (event) penting seperti "Pesanan Dibuat" melalui perantara event, bukan saling memanggil langsung secara menunggu.\n\nBayangkan EDA seperti menempel pengumuman di papan informasi: daripada menelepon 200 tamu satu per satu, penyelenggara cukup menempel pengumuman di papan, lalu tim katering, fotografer, dan tamu menyiapkan diri masing-masing.',
    coreMechanics: [
      'Event Notification: Sinyal kecil (`{ orderId }`); consumer memanggil balik jika butuh detail.',
      'Event-Carried State Transfer: Membawa salinan data lengkap agar consumer menyimpan read-copy lokal.',
      'Transactional Outbox: Simpan baris DB dan event outbox dalam 1 transaksi SQL agar tidak ada event yang hilang.',
    ],
    whenToUse: [
      'Gunakan EDA untuk alur kerja lintas domain, audit log, analitik real-time, dan memisahkan efek samping lambat dari API user.',
    ],
    whenToAvoid: [
      'Hindari EDA murni saat user butuh jawaban sinkron seketika (mis. cek apakah username sudah dipakai).',
    ],
    tradeoffs: [
      {
        aspect: 'Ketahanan vs Kompleksitas',
        pros: 'Isolasi kegagalan tinggi, mudah diperluas, dan alami meredam lonjakan beban.',
        cons: 'Melacak alur ujung-ke-ujung lebih sulit dan harus menangani eventual consistency.',
      },
    ],
    problem:
      'Rantai panggilan sinkron membuat satu layanan analitik atau notifikasi yang lambat ikut melumpuhkan aksi utama pengguna.',
    solution:
      'Layanan inti memancarkan domain event ke Kafka; layanan lain mengonsumsi secara asinkron dan membangun read-view masing-masing.',
    outcome:
      'Perjalanan inti pengguna tetap di bawah 50 ms terlepas dari beban analitik atau batch di belakang.',
    steps: {
      'eda-1': {
        shortLabel: 'Alur Event',
        title: 'Bereaksi terhadap fakta secara asinkron',
        description:
          'Saat `OrderPlaced` masuk ke Event Broker, `Inventory`, `Billing`, dan `Notifications` bereaksi sendiri-sendiri. Jika `Notifications` mati 5 menit, Checkout tetap sukses 100%!',
        keyIdea: 'EDA menghilangkan ketergantungan waktu — service tidak harus online di milidetik yang sama.',
      },
    },
  },
  p2p: {
    title: 'P2P (Peer-to-Peer)',
    subtitle: 'Jaringan terdesentralisasi di mana setiap peserta menjadi client sekaligus server tanpa titik pusat.',
    learningObjectives: [
      'Client-Server vs P2P vs Structured DHT (Kademlia)',
      'WebRTC & NAT Traversal (STUN / TURN)',
      'Berbagi bandwidth & ketahanan vs kerumitan koordinasi',
    ],
    explanation:
      'Peer-to-Peer (P2P) adalah jaringan di mana setiap perangkat peserta terhubung dan bertukar data langsung satu sama lain tanpa bergantung pada satu server pusat. Setiap perangkat bisa bertindak sebagai penerima sekaligus pengirim data.\n\nBayangkan P2P seperti acara makan bersama (potluck) dibanding restoran: di restoran, satu dapur memasak untuk semua orang dan kewalahan jika 500 tamu datang. Di acara potluck, setiap tamu membawa masakan dan saling berbagi langsung.',
    coreMechanics: [
      'Distributed Hash Table (DHT): Memetakan hash konten ke peer dalam O(log N) hop tanpa direktori pusat.',
      'WebRTC + ICE (STUN/TURN): Membantu browser menemukan IP publik di balik router rumah (NAT) untuk streaming P2P.',
      'Gossip Protocol: Peer saling bertukar daftar anggota dengan tetangga acak.',
    ],
    whenToUse: [
      'Gunakan P2P untuk panggilan video/suara 1-lawan-1 (WebRTC), distribusi file raksasa (BitTorrent/Docker P2P), dan jaringan terdesentralisasi.',
    ],
    whenToAvoid: [
      'Hindari P2P untuk sistem yang butuh moderasi terpusat, konsistensi ketat, atau video call 100 orang sekaligus (gunakan media server SFU).',
    ],
    tradeoffs: [
      {
        aspect: 'Biaya Origin Nol vs Reliabilitas',
        pros: 'Menghilangkan bottleneck bandwidth pusat dan titik kegagalan tunggal.',
        cons: 'Peer bisa offline mendadak, firewall kantor memblokir UDP langsung (butuh relay TURN), dan kontrol keamanan lebih rumit.',
      },
    ],
    problem:
      'Mengalirkan jutaan panggilan video HD 1-lawan-1 lewat server pusat memakan bandwidth sangat mahal dan menambah latensi.',
    solution:
      'Untuk panggilan 1-lawan-1, WebRTC memakai STUN untuk menyambungkan Peer A dan B langsung lewat UDP, hanya memakai TURN jika firewall memblokir.',
    outcome:
      'Panggilan jernih berlatensi rendah dengan biaya relay media server minimal.',
    steps: {
      'p2p-1': {
        shortLabel: 'Mesh / DHT',
        title: 'Berbagi bandwidth & data langsung antar-peer',
        description:
          'Alih-alih 10.000 orang mengunduh 4 GB dari 1 server, Peer A mengunduh potongan dari Peer B, C, dan D langsung — kapasitas tumbuh seiring jumlah peserta!',
        keyIdea: 'Di Client-Server, makin banyak user = server makin berat. Di P2P, makin banyak user = makin besar kapasitas.',
      },
    },
  },
  serverless: {
    title: 'Serverless (FaaS & Edge)',
    subtitle: 'Menjalankan fungsi sesuai permintaan dengan scale-to-zero otomatis dan tanpa mengurus server.',
    learningObjectives: [
      'FaaS (AWS Lambda, Cloudflare Workers) & scale-to-zero',
      'Cold start vs warm invocation',
      'Batas waktu eksekusi & connection pooling database',
    ],
    explanation:
      'Serverless adalah model layanan cloud di mana kode Anda hanya dijalankan saat ada permintaan atau pemicu yang masuk, lalu dimatikan saat sepi. Anda tidak perlu mengelola server sendiri dan hanya membayar sesuai durasi pemakaian.\n\nBayangkan Serverless seperti naik taksi online dibanding membeli mobil pribadi: punya mobil sendiri berarti Anda tetap bayar parkir dan servis meski sedang tidur. Naik taksi berarti Anda hanya membayar perjalanan 10 menit saat butuh — meski sesekali perlu menunggu sebentar di awal.',
    coreMechanics: [
      'Event Triggers: Dipicu oleh API Gateway HTTP, upload S3, antrean SQS, atau jadwal Cron.',
      'Cold Start: Panggilan pertama setelah sepi butuh waktu booting runtime (50–400 ms di Lambda; <5 ms di V8 Edge).',
      'Connection Pooling: Hubungkan ke SQL via RDS Proxy/PgBouncer agar 1.000 Lambda tidak menghabiskan koneksi DB.',
    ],
    whenToUse: [
      'Sangat cocok untuk trafik yang naik-turun tajam, webhook, resize gambar, cron job, dan tim startup yang ingin bergerak cepat.',
    ],
    whenToAvoid: [
      'Hindari untuk beban kerja CPU berat 24/7 yang stabil (container/VM 2x–4x lebih murah) atau tugas di atas 15 menit.',
    ],
    tradeoffs: [
      {
        aspect: 'Nol Ops vs Cold Start & Biaya Skala Tinggi',
        pros: 'Tidak perlu patching OS, elastisitas instan, dan biaya $0 saat tidak ada trafik.',
        cons: 'Lonjakan latensi cold-start, batas durasi eksekusi, dan lebih mahal per-request pada RPS tinggi konstan.',
      },
    ],
    problem:
      'FaaS berbasis container tradisional mengalami cold start 300ms–2 detik dan terbatas di satu region.',
    solution:
      'Cloudflare Workers menjalankan V8 JavaScript isolate ringan alih-alih container OS penuh, sehingga menyala di bawah 5 ms di tiap kota edge.',
    outcome:
      'Menghilangkan cold start yang terasa untuk API edge, middleware auth, dan routing.',
    steps: {
      'sl-1': {
        shortLabel: 'Scale to Zero',
        title: 'Bayar hanya untuk milidetik kode Anda berjalan',
        description:
          'Saat jam 3 pagi sepi, 0 instance menyala (biaya $0). Saat jam 9 pagi 500 request masuk, cloud menyalakan 500 fungsi paralel.',
        keyIdea: 'Serverless menghapus pengelolaan server, tapi waspadai Cold Start dan kelelahan koneksi database.',
      },
    },
  },
  'domain-driven-design': {
    title: 'Domain-Driven Design (DDD)',
    subtitle: 'Memodelkan perangkat lunak kompleks mengikuti domain bisnis nyata, Ubiquitous Language, dan Bounded Context.',
    learningObjectives: [
      'Ubiquitous Language (kosakata bersama developer & ahli bisnis)',
      'Bounded Contexts (mengapa "User" berbeda di Billing vs Auth)',
      'Entities, Value Objects, dan Aggregates',
    ],
    explanation:
      'Domain-Driven Design (DDD) adalah pendekatan merancang perangkat lunak dengan membagi sistem besar sesuai batas area bisnisnya (Bounded Context) dan menyamakan istilah antara tim bisnis dan programmer. Setiap area bisnis memiliki model data sendiri yang jelas agar tidak tercampur aduk.\n\nBayangkan bagian-bagian di rumah sakit: bagi Resepsionis, "Pasien" berarti nama dan kartu asuransi; bagi Apotek, artinya alergi dan resep obat; bagi Kasir, artinya tagihan. Memisahkan formulir tiap bagian mencegah satu formulir raksasa yang membingungkan semua orang.',
    coreMechanics: [
      'Ubiquitous Language: Nama kelas & method di kode cocok dengan istilah bisnis nyata (`Order.cancel()`).',
      'Entity vs Value Object: Entity punya ID tetap (`Order #42`); Value Object didefinisikan oleh nilainya (`Money(50, "USD")`, immutable).',
      'Aggregate Root: Menjaga aturan bisnis tetap konsisten di dalam satu batas transaksi.',
    ],
    whenToUse: [
      'Gunakan DDD untuk domain bisnis yang kaya aturan (fintech, e-commerce, logistik, kesehatan) dan saat memecah monolith.',
    ],
    whenToAvoid: [
      'Hindari boilerplate DDD taktikal yang berat untuk aplikasi CRUD admin sederhana.',
    ],
    tradeoffs: [
      {
        aspect: 'Kemudahan Rawat Jangka Panjang vs Pemodelan Awal',
        pros: 'Mencegah kode ruwet ("Big Ball of Mud") dan menyelaraskan batas tim.',
        cons: 'Butuh pengalaman dan kolaborasi bisnis di awal; berlebihan jika dipakai untuk CRUD sederhana.',
      },
    ],
    problem:
      'Satu model `Order` & `Shop` raksasa menumpuk ribuan method yang disentuh oleh semua tim secara bersamaan.',
    solution:
      'Shopify membagi codebase menjadi paket Bounded Context tegas (Billing, Shipping, Inventory, Checkout) yang hanya berkomunikasi lewat API publik & event.',
    outcome:
      'Tiap tim bergerak independen tanpa takut merusak aturan bisnis tim lain.',
    steps: {
      'ddd-1': {
        shortLabel: 'Bounded Context',
        title: 'Memisahkan model berdasarkan Bounded Context',
        description:
          'Di Auth, "Customer" adalah `{ id, email, passwordHash }`. Di Shipping, "Customer" adalah `{ id, alamat, telepon }`. Berikan tiap konteks model bersihnya sendiri!',
        keyIdea: 'Bounded Context adalah cetak biru terbaik untuk menentukan batas modul atau microservices.',
      },
    },
  },
  'clean-architecture': {
    title: 'Clean Architecture (Hexagonal)',
    subtitle: 'Menjaga aturan bisnis inti 100% independen dari framework, router HTTP, dan database.',
    learningObjectives: [
      'Dependency Rule (lapisan luar bergantung ke domain dalam, bukan sebaliknya)',
      'Ports (interface) & Adapters (Postgres, Express, Redis)',
      'Unit test logika bisnis super cepat tanpa database',
    ],
    explanation:
      'Clean Architecture adalah cara menyusun struktur kode secara berlapis agar aturan bisnis inti tetap bersih dan terpisah dari urusan teknis seperti framework web atau jenis database. Dengan aturan ini, mengganti database atau framework di masa depan tidak akan merusak logika bisnis utama.\n\nBayangkan Clean Architecture seperti colokan USB-C universal di laptop: otak laptop tidak peduli apakah Anda mencolokkan monitor, mouse, atau flashdisk merek apa — selama cocok dengan port antarmukanya, perangkat bisa diganti kapan saja tanpa membongkar laptop.',
    coreMechanics: [
      'Inner Core (Entities & Use Cases): Aturan bisnis murni tanpa import framework luar.',
      'Ports (Interfaces): `interface OrderRepo { save(order): Promise<void> }` dimiliki oleh lapisan Use Case.',
      'Adapters (Outer Layer): Controller Express, client Stripe, dan repository Postgres.',
    ],
    whenToUse: [
      'Gunakan untuk layanan backend jangka panjang dengan logika bisnis kompleks, banyak pintu masuk (HTTP + Queue + CLI), dan butuh unit test ketat.',
    ],
    whenToAvoid: [
      'Jangan membuat 5 lapis interface yang rumit untuk microservice CRUD kecil berisi 2 endpoint.',
    ],
    tradeoffs: [
      {
        aspect: 'Kemudahan Test vs Boilerplate',
        pros: 'Unit test logika inti berjalan 5 ms tanpa Docker/DB, dan mengganti ORM/framework sangat mudah.',
        cons: 'Lebih banyak file, mapping DTO, dan interface di awal dibanding menulis SQL langsung di route handler.',
      },
    ],
    problem:
      'Mengikat aturan perbankan inti langsung ke library SQL dan API pihak ketiga membuat testing lambat dan migrasi berisiko.',
    solution:
      'Use case inti hanya bergantung pada interface Go/TS; adapter database dan jaringan kartu diletakkan di lapisan terluar.',
    outcome:
      'Unit test finansial berjalan cepat dan deterministik serta mudah mengganti vendor.',
    steps: {
      'ca-1': {
        shortLabel: 'Dependency Rule',
        title: 'Ketergantungan mengarah ke dalam menuju Domain',
        description:
          'Use Case (`PlaceOrder`) mendefinisikan interface `OrderRepo` (Port). Postgres dan Express berada di lapisan luar (Adapter) dan mengimplementasikan interface tersebut.',
        keyIdea: 'Framework, database, dan UI hanyalah detail yang bisa diganti; aturan bisnis adalah aset utama Anda.',
      },
    },
  },
};
