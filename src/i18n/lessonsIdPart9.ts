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
      'HTTP Cookies adalah pasangan key-value kecil (maksimal ~4 KB per cookie) yang dikirim server lewat header respons `Set-Cookie` lalu otomatis dilampirkan kembali oleh browser pada setiap request HTTP yang cocok. Flag keamanan (`HttpOnly`, `Secure`, `SameSite=Lax/Strict`, `Path`, `Max-Age`) mengatur apakah JavaScript boleh membacanya, wajib HTTPS, dan apakah dikirim pada request lintas situs.\n\nBayangkan HTTP Cookie seperti stempel VIP di tangan Anda saat masuk konser: sekali penjaga gerbang mengecap tangan Anda (`Set-Cookie`), Anda tidak perlu menunjukkan tiket lagi di setiap stan — browser otomatis menunjukkan cap itu tiap kali Anda memesan, dan dengan `HttpOnly`, tidak ada orang lain yang bisa menyalin cap tersebut dari tangan Anda.',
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
      'Browser Storage API menyimpan data secara lokal di perangkat pengguna sesuai aturan Same-Origin Policy (`protokol + domain + port`). `localStorage` menyediakan penyimpanan key-value string sinkron ~5 MB yang bertahan setelah browser ditutup; `sessionStorage` terisolasi per tab; `IndexedDB` adalah store NoSQL asinkron untuk data offline berukuran besar.\n\nBayangkan `localStorage` seperti catatan tempel (sticky note) di monitor meja kerja Anda: sangat praktis untuk mengingat tema gelap atau pilihan bahasa (`EN`/`ID`) meski komputer dimatikan, tetapi siapa saja yang lewat ke meja Anda (skrip JS pihak ketiga atau celah XSS) bisa membacanya — jadi jangan pernah menulis PIN bank atau token login di sana!',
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
      'Session Management menjaga status autentikasi pengguna di antara request HTTP yang stateless. Pada **Stateful Session**, client hanya memegang Session ID acak buram (`HttpOnly` cookie) sementara data sesi disimpan di Redis; pada **Stateless Session**, klaim terenkripsi/bertanda tangan ditaruh di JWT berumur pendek.\n\nBayangkan Stateful Redis Session seperti tiket penitipan jaket di bioskop: karcisnya (`sid=8f2a`) tidak berisi data pribadi apa pun, sementara petugas (Redis) yang memegang jaket asli Anda. Jika karcis Anda dicuri, petugas cukup mencoret nomor `8f2a` di daftarnya (pencabutan instan!) dan pencuri tidak mendapat apa-apa.',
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
