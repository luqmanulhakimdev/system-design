import type { LessonTranslation } from './types';

export const LESSONS_ID_PART8: Record<string, LessonTranslation> = {
  'form-verification': {
    title: 'Form Verification & Validation',
    subtitle: 'Melindungi backend dengan validasi skema, cek anti-bot, dan verifikasi email/OTP — jangan pernah percaya input client.',
    learningObjectives: [
      'Validasi UX di client vs validasi Zero-Trust di server',
      'Validasi skema (Zod / JSON Schema) & mencegah Mass Assignment',
      'Verifikasi Email / OTP & proteksi bot (Turnstile / Rate Limit)',
    ],
    explanation:
      'Form Verification adalah proses memeriksa kebenaran data yang dikirim pengguna lewat formulir (seperti format email, panjang teks, dan perlindungan dari bot) sekaligus memastikan kepemilikan email atau nomor HP lewat kode OTP. Pemeriksaan wajib dilakukan di server karena pemeriksaan di browser mudah dilewati.\n\nBayangkan naik pesawat internasional: menimbang koper di rumah membantu Anda agar tidak repot, tetapi petugas bandara tetap memindai koper dan mengecek paspor Anda di gerbang sebelum mengizinkan Anda masuk.',
    coreMechanics: [
      'Allowlist Schema Parsing: Ambil hanya field yang diizinkan (`{ name, email }`) agar penyerang tidak bisa menyisipkan `{ role: "admin" }`.',
      'Hashed One-Time Tokens: Simpan `SHA-256(otp)` di Redis dengan TTL 5–10 menit dan maksimal 5 kali percobaan.',
      'Respon Seragam: Pada reset password, tampilkan pesan netral agar penyerang tidak bisa menebak email mana yang terdaftar.',
    ],
    whenToUse: [
      'Wajibkan validasi skema di server pada setiap endpoint `POST`/`PUT`/`PATCH` serta verifikasi OTP saat daftar, ganti email, atau transfer besar.',
    ],
    whenToAvoid: [
      'Jangan memakai regex terlalu kaku pada nama/email, dan jangan pernah menyimpan kode OTP mentah di log.',
    ],
    tradeoffs: [
      {
        aspect: 'Friksi Pengguna vs Keamanan',
        pros: 'OTP/CAPTCHA menghentikan pendaftaran bot spam dan serangan brute-force.',
        cons: 'Terlalu banyak langkah verifikasi menurunkan konversi — tampilkan CAPTCHA secara adaptif hanya saat trafik mencurigakan.',
      },
    ],
    problem:
      'Penyerang membuat skrip ribuan pendaftaran palsu lewat `curl`, melewati validasi form React dan menghabiskan kuota email.',
    solution:
      'Backend menerapkan allowlist skema ketat, tantangan Turnstile adaptif, rate limit IP, serta token OTP ter-hash berumur singkat.',
    outcome:
      'Akun spam terblokir tanpa mengganggu pengguna asli.',
    steps: {
      'fv-1': {
        shortLabel: 'Alur Verifikasi',
        title: 'Validasi skema, blokir bot, dan verifikasi kepemilikan',
        description:
          'Client memberi feedback UX instan, sementara Server mem-parsing skema allowlist (Zod), mengecek anti-bot, lalu mengirim OTP berumur 10 menit.',
        keyIdea: 'Siapa pun bisa melewati form React Anda lewat `curl` — selalu anggap input client tidak tepercaya dan validasi ketat di server.',
      },
    },
  },
  pagination: {
    title: 'Pagination (Offset vs Cursor)',
    subtitle: 'Memecah jutaan baris database tanpa membuat halaman ke-10.000 lambat atau memunculkan item ganda.',
    learningObjectives: [
      'Offset Pagination (LIMIT/OFFSET) & mengapa ia melambat',
      'Cursor / Keyset Pagination (WHERE id < cursor LIMIT 20)',
      'Menangani data baru masuk real-time tanpa baris terlewat atau ganda',
    ],
    explanation:
      'Pagination adalah teknik membagi daftar data yang sangat banyak menjadi halaman-halaman kecil agar aplikasi tetap cepat dan ringan. Offset Pagination melompat berdasarkan nomor halaman (makin lambat di halaman belakang), sedangkan Cursor Pagination memakai penanda item terakhir agar tetap cepat di halaman mana pun.\n\nBayangkan membaca novel 1.000 halaman: Offset seperti menghitung dari halaman 1 setiap kali ingin lanjut membaca halaman 642. Cursor seperti menaruh pembatas buku di halaman 642 — besok Anda langsung membuka tepat di halaman itu dalam 1 detik.',
    coreMechanics: [
      'Ambil `limit + 1`: Query 21 baris untuk ukuran halaman 20 — jika dapat 21, artinya `hasNextPage = true` (hemat tanpa `COUNT(*)`!).',
      'Opaque Cursor: Encode `(created_at, id)` ke Base64 agar client menganggapnya token buram.',
      'Tie-Breaker Unik: Selalu sertakan `id` unik bersama `created_at` agar baris dengan waktu sama persis tidak terlewat.',
    ],
    whenToUse: [
      'Gunakan Cursor Pagination untuk infinite scroll, feed sosial, riwayat chat, dan API publik.',
      'Gunakan Offset Pagination hanya untuk tabel admin kecil (< 10rb baris) yang butuh tombol nomor halaman (`1 2 3 ... 10`).',
    ],
    whenToAvoid: [
      'Jangan jalankan `SELECT COUNT(*) FROM tabel_raksasa` di setiap request pagination — gunakan tombol "Next" atau estimasi jumlah.',
    ],
    tradeoffs: [
      {
        aspect: 'Kecepatan vs Lompat Halaman Acak',
        pros: 'Cursor pagination tetap di bawah 5 ms di kedalaman mana pun dan bebas duplikat saat ada insert baru.',
        cons: 'Cursor pagination tidak bisa melompat langsung dari Halaman 1 ke Halaman 47.',
      },
    ],
    problem:
      'Pengguna yang menggulir channel chat ramai melihat pesan ganda setiap kali pesan baru masuk di bawah Offset pagination.',
    solution:
      'API beralih ke Cursor/Keyset pagination (`starting_after=evt_123`) memakai ID terindeks dan lookahead `limit + 1`.',
    outcome:
      'Scrolling mulus bebas duplikat dengan beban database yang konstan.',
    steps: {
      'pg-1': {
        shortLabel: 'Offset vs Cursor',
        title: 'Mengapa OFFSET 100.000 lambat — dan Cursor tetap 2 ms',
        description:
          '`OFFSET 100000` memaksa Postgres membaca dan membuang 100.000 baris tiap kali! Cursor (`WHERE id < last_id`) langsung melompat via B-Tree dalam 2 ms.',
        keyIdea: 'Pakai Cursor untuk feed tak terbatas dan data besar; pakai Offset hanya untuk tabel admin kecil.',
      },
    },
  },
  'notification-system': {
    title: 'Notification System (Push, Email, SMS)',
    subtitle: 'Mengirim jutaan notifikasi ke Push, Email, SMS, dan In-App secara andal tanpa mengganggu pengguna.',
    learningObjectives: [
      'Antrean prioritas: Kritis (OTP) vs Massal (Promo)',
      'Adapter multi-kanal (FCM/APNs, SES/SendGrid, Twilio)',
      'Preferensi pengguna, deduplikasi & rate limiting',
    ],
    explanation:
      'Notification System adalah layanan terpusat yang mengirimkan pesan ke pengguna melalui berbagai saluran (seperti Push Notification HP, Email, SMS, dan notifikasi dalam aplikasi) dengan memisahkan pesan mendesak (seperti OTP) dari pesan biasa (seperti promo) serta menghormati pengaturan pilihan pengguna.\n\nBayangkan kantor pos pintar dengan kurir kilat dan pos biasa: kode OTP login dikirim dengan kurir kilat agar sampai dalam hitungan detik, sedangkan email promo dikirim dengan pos reguler — dan jika pengguna mematikan notifikasi promo, sistem otomatis melewatinya.',
    coreMechanics: [
      'Isolasi Antrean Prioritas: Pisahkan `critical` (OTP, alert fraud) dari `bulk` (newsletter) agar promo 1 juta email tidak menunda OTP!',
      'Preferensi & Frequency Cap: Hormati opt-out user, jam tenang (quiet hours), dan batas maksimal notifikasi per jam.',
      'Failover Penyedia & DLQ: Jika vendor SMS A error 503, otomatis alihkan ke vendor B; masukkan gagal permanen ke DLQ.',
    ],
    whenToUse: [
      'Pusatkan layanan notifikasi begitu aplikasi punya 2+ kanal (mis. Email + Push) atau butuh kontrol preferensi & pelacakan kirim.',
    ],
    whenToAvoid: [
      'Jangan pernah mengirim email/SMS secara sinkron di dalam transaksi SQL checkout — selalu taruh di antrean asinkron.',
    ],
    tradeoffs: [
      {
        aspect: 'Biaya SMS vs Push',
        pros: 'Mobile Push (FCM/APNs) hampir gratis dan kaya tampilan; SMS tetap sampai meski user tidak punya paket internet.',
        cons: 'SMS berbiaya per pesan dan rawan disalahgunakan bot penyedot OTP tanpa rate limit ketat.',
      },
    ],
    problem:
      'Kampanye promo besar menyumbat antrean email/SMS bersama sehingga OTP login dan notifikasi kedatangan driver terlambat.',
    solution:
      'Airbnb & Grab memisahkan antrean transaksional dari antrean marketing, menerapkan frequency cap, dan menambah failover multi-vendor SMS.',
    outcome:
      'Notifikasi kritis terkirim di bawah 2 detik bahkan saat kampanye promo besar berlangsung.',
    steps: {
      'ns-1': {
        shortLabel: 'Multi-Kanal',
        title: 'Antrean prioritas + adapter kanal + preferensi user',
        description:
          'Event masuk ke Notification Service yang mengecek preferensi user, lalu mengarahkan OTP ke High-Priority Queue dan promo ke Bulk Queue.',
        keyIdea: 'Selalu pisahkan notifikasi OTP/keamanan dari ledakan promo marketing di antrean berbeda agar OTP tidak pernah telat!',
      },
    },
  },
};
