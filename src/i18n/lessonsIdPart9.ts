import type { LessonTranslation } from './types';

export const LESSONS_ID_PART9: Record<string, LessonTranslation> = {
  'http-cookies': {
    title: 'HTTP Cookies & SameSite',
    subtitle: 'Bagaimana browser otomatis melampirkan token kecil di tiap request — dan cara HttpOnly, Secure & SameSite menangkal XSS dan CSRF.',
    learningObjectives: [
      'Siklus Set-Cookie & pengiriman otomatis oleh browser',
      'HttpOnly (blokir JS/XSS), Secure (khusus HTTPS), SameSite (blokir CSRF)',
      'Batas ukuran 4 KB & mengapa cookie harus tetap ringkas',
    ],
    explanation:
      'HTTP Cookies adalah potongan data kecil yang dikirim server ke browser pengguna, lalu otomatis dikirim kembali oleh browser setiap kali pengguna mengakses situs yang sama. Cookie sering dipakai untuk menyimpan ID sesi login dengan pengaturan keamanan agar tidak bisa dicuri oleh skrip berbahaya.\n\nBayangkan HTTP Cookie seperti stempel VIP di tangan Anda saat masuk konser: sekali penjaga gerbang mengecap tangan Anda, Anda tidak perlu menunjukkan tiket lagi di setiap stan — dan dengan aturan keamanan yang tepat, tidak ada orang lain yang bisa menyalin cap tersebut.',
    coreMechanics: [
      '`HttpOnly`: Memblokir akses JavaScript `document.cookie`, melindungi token sesi meski ada celah XSS.',
      '`Secure`: Memastikan cookie hanya dikirim melalui koneksi HTTPS terenkripsi.',
      '`SameSite=Lax` / `Strict`: Mencegah situs pihak ketiga memalsukan request POST dengan cookie Anda (pertahanan CSRF).',
    ],
    whenToUse: [
      'Gunakan cookie `HttpOnly; Secure; SameSite=Lax` untuk sesi autentikasi web.',
    ],
    whenToAvoid: [
      'Jangan menyimpan JSON besar (> 4 KB) di cookie — cookie dikirim ulang di *setiap* request HTTP sehingga memboroskan bandwidth.',
    ],
    tradeoffs: [
      {
        aspect: 'Pengiriman Otomatis vs Bandwidth & CSRF',
        pros: 'Nol kode manajemen token di frontend dan kebal pencurian XSS bila memakai `HttpOnly`.',
        cons: 'Otomatis ikut terkirim di tiap request yang cocok (wajib pasang `SameSite` atau CSRF token).',
      },
    ],
    problem:
      'Pengambilalihan subdomain atau redirect HTTP tidak aman bisa menimpa atau membocorkan cookie autentikasi.',
    solution:
      'Prefix `__Host-` memaksa aturan `Secure`, `Path=/`, dan melarang atribut `Domain` sehingga cookie terkunci ketat di origin persis.',
    outcome:
      'Isolasi cookie sesi paling kuat yang ditegakkan langsung oleh browser.',
    steps: {
      'ck-1': {
        shortLabel: 'Set-Cookie',
        title: 'Cookie tangguh dengan HttpOnly + Secure + SameSite',
        description:
          'Setelah login, server membalas `Set-Cookie: sid=xyz; HttpOnly; Secure; SameSite=Lax`. Browser menyembunyikannya dari JS dan otomatis melampirkannya pada request HTTPS.',
        keyIdea: 'Selalu pasang `HttpOnly; Secure; SameSite=Lax` pada cookie sesi untuk menangkal pencurian XSS dan serangan CSRF.',
      },
    },
  },
  'browser-local-storage': {
    title: 'Browser Storage (LocalStorage & IndexedDB)',
    subtitle: 'Penyimpanan sisi client untuk state UI dan data offline — serta mengapa secret TIDAK BOLEH ditaruh di localStorage.',
    learningObjectives: [
      'Perbedaan localStorage vs sessionStorage vs IndexedDB',
      'Kuota ~5 MB & pemblokiran sinkron di main thread',
      'Mengapa celah XSS membuat localStorage berbahaya untuk JWT/secret',
    ],
    explanation:
      'Browser Storage API (seperti localStorage, sessionStorage, dan IndexedDB) adalah tempat penyimpanan data langsung di dalam browser pengguna. Penyimpanan ini cocok untuk menyimpan preferensi tampilan (seperti mode gelap atau pilihan bahasa), tetapi tidak aman untuk menyimpan token login atau data rahasia karena bisa dibaca oleh JavaScript.\n\nBayangkan localStorage seperti catatan tempel (sticky note) di monitor meja kerja Anda: sangat praktis untuk mengingat pilihan tema meski komputer dimatikan, tetapi siapa saja yang lewat ke meja Anda bisa membacanya — jadi jangan pernah menulis PIN bank di sana.',
    coreMechanics: [
      '`localStorage`: String KV sinkron (~5 MB), bertahan saat browser ditutup, dibagi antar tab satu origin.',
      '`sessionStorage`: Terhapus otomatis saat tab ditutup; cocok untuk state formulir multi-langkah per tab.',
      '`IndexedDB`: Asinkron, terindeks, menampung ratusan MB untuk aplikasi PWA offline-first.',
    ],
    whenToUse: [
      'Gunakan `localStorage` untuk preferensi UI (tema `dark`/`light`, bahasa `en`/`id`, status sidebar) dan draf teks sementara.',
    ],
    whenToAvoid: [
      'JANGAN PERNAH menyimpan JWT access token, refresh token, atau API key di `localStorage` — satu skrip XSS atau library npm jahat bisa mencurinya.',
    ],
    tradeoffs: [
      {
        aspect: 'Kesederhanaan Sinkron vs Keamanan & Blocking',
        pros: 'API `getItem`/`setItem` sangat mudah dipakai tanpa request jaringan.',
        cons: 'Operasi sinkron memblokir main thread UI pada JSON besar, dan terbuka penuh terhadap XSS.',
      },
    ],
    problem:
      'Menyimpan file desain atau pohon catatan besar di `localStorage` mentok di batas 5 MB dan membuat UI macet saat `JSON.parse()`.',
    solution:
      'Snapshot dokumen offline disimpan secara asinkron di `IndexedDB`, preferensi ringan di `localStorage`, dan token auth di `HttpOnly` cookie.',
    outcome:
      'Aplikasi tetap responsif, bisa dipakai offline, dan bebas kebocoran token.',
    steps: {
      'ls-1': {
        shortLabel: 'Storage Browser',
        title: 'Preferensi UI di localStorage; secret di HttpOnly Cookie',
        description:
          '`localStorage` menyimpan ~5 MB string lintas restart (cocok untuk tema/bahasa). Namun semua JS bisa membacanya, jadi jangan taruh token auth di sini!',
        keyIdea: 'Pakai `localStorage` untuk state UI non-sensitif; `IndexedDB` untuk data offline besar; jangan pernah simpan secret di storage JS.',
      },
    },
  },
  'user-sessions': {
    title: 'Session Management (Redis vs JWT)',
    subtitle: 'Melacak pengguna yang sedang login di balik server stateless — dan mendukung "Keluar dari semua perangkat" seketika.',
    learningObjectives: [
      'Stateful Server Session (Opaque ID di Redis) vs Stateless JWT',
      'Pencabutan sesi instan & fitur "Log out all devices"',
      'Rotasi Session ID saat login untuk mencegah Session Fixation',
    ],
    explanation:
      'Session Management adalah cara sistem mengingat apakah seorang pengguna sedang login di antara permintaan HTTP yang tidak saling mengingat. Pada Stateful Session, browser hanya memegang ID acak sementara data login disimpan di server (Redis); pada Stateless Session, data login yang ditandatangani digital disimpan di dalam token (JWT).\n\nBayangkan Stateful Session seperti tiket penitipan jaket di bioskop: karcisnya tidak berisi data pribadi apa pun, sementara petugas yang memegang jaket asli Anda. Jika karcis dicuri, petugas cukup mencoret nomor tersebut dari daftar sehingga akses langsung dicabut.',
    coreMechanics: [
      'Opaque Session ID: Buat angka acak CSPRNG 128–256 bit agar tidak bisa ditebak penyerang.',
      'Sliding Expiration: Perpanjang TTL Redis saat pengguna aktif, dengan batas maksimal absolut (mis. 30 hari).',
      'Pertahanan Session Fixation: Selalu terbitkan `session_id` baru setelah login atau ganti password.',
    ],
    whenToUse: [
      'Gunakan Stateful Session berbasis Redis untuk aplikasi web konsumen, dashboard admin, dan perbankan yang butuh logout instan.',
    ],
    whenToAvoid: [
      'Jangan menimbun megabyte data keranjang belanja ke dalam objek sesi — jaga sesi tetap ramping (`userId`, `role`, `tenantId`).',
    ],
    tradeoffs: [
      {
        aspect: 'Stateful Redis Session vs Stateless JWT',
        pros: 'Pencabutan akses instan, ukuran cookie sangat kecil, dan nol data PII bocor ke client.',
        cons: 'Membutuhkan lookup Redis super cepat (~0,5 ms) di setiap request terautentikasi.',
      },
    ],
    problem:
      'JWT stateless murni tidak bisa dibatalkan seketika saat pengguna mengklik "Keluar dari semua perangkat" karena laptopnya hilang.',
    solution:
      'Sesi dilacak di Redis dengan kunci `user_id -> [session_ids]` sehingga pencabutan 1 perangkat atau semua sesi langsung berlaku.',
    outcome:
      'Kontrol keamanan akun penuh dengan kecepatan verifikasi sub-milidetik.',
    steps: {
      'ses-1': {
        shortLabel: 'Sesi Redis',
        title: 'Session ID di Cookie -> Lookup Redis super cepat',
        description:
          'Saat login, backend membuat `session_id` acak 256-bit, menyimpannya di Redis dengan TTL, lalu mengirim cookie `HttpOnly`. Menghapus key Redis langsung me-logout user!',
        keyIdea: 'Sesi Redis memberi Anda kemampuan pencabutan instan ("Log out semua perangkat") dengan latensi lookup < 1 ms.',
      },
    },
  },
};
