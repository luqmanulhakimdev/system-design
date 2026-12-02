import type { LessonTranslation } from './types';

export const LESSONS_ID_PART6: Record<string, LessonTranslation> = {
  'retry-mechanism': {
    title: 'Retry Mechanism (Backoff, Jitter & Budgets)',
    subtitle: 'Memulihkan gangguan jaringan sesaat secara otomatis tanpa memicu badai retry buatan sendiri.',
    learningObjectives: [
      'Error yang boleh di-retry (503, 429, timeout) vs tidak boleh (400, 401, 404)',
      'Fixed vs Exponential Backoff + Full Jitter',
      'Retry Budget untuk mencegah amplifikasi kegagalan berantai',
    ],
    explanation:
      'Retry Mechanism mengulang operasi yang gagal sementara secara otomatis menggunakan batas percobaan, Exponential Backoff (`base * 2^percobaan`), Jitter acak, serta Retry Budget (membatasi total retry maksimal misalnya 10% dari trafik normal). Hanya error sementara (`429`, `502`, `503`, `504`, timeout) pada operasi idempoten yang boleh diulang.\n\nBayangkan Retry Mechanism seperti mengetuk pintu rumah teman: jika tidak langsung dibuka, Anda tidak menggedor pintu 50 kali dalam 2 detik. Anda menunggu 10 detik, lalu 20 detik, lalu 40 detik — dan jika seluruh tetangga ikut mengetuk bersamaan, Anda berhenti agar pintu tidak roboh.',
    coreMechanics: [
      'Klasifikasi Error: Retry `5xx` / `429` / timeout; JANGAN PERNAH retry `400`, `401`, `403`, atau `404`.',
      'Patuhi `Retry-After`: Jika API membalas `429` dengan `Retry-After: 5`, tunggu minimal 5 detik.',
      'Retry Budget: Batasi retry global (maks 10% trafik ekstra) agar layanan yang sekarat tidak dihantam beban 3x lipat.',
    ],
    whenToUse: [
      'Gunakan untuk gangguan jaringan sesaat, restart pod singkat, dan backoff rate-limit pada request idempoten.',
    ],
    whenToAvoid: [
      'Jangan lakukan retry di setiap lapis rantai 5-service (3⁵ = 243x beban!) — lakukan retry hanya di client terluar atau gunakan retry budget.',
    ],
    tradeoffs: [
      {
        aspect: 'Tingkat Sukses vs Tail Latency',
        pros: 'Menyembunyikan gangguan infrastruktur 1% dari pengguna akhir.',
        cons: 'Terlalu banyak retry menambah detik ekstra pada latensi P99.',
      },
    ],
    problem:
      'Aturan baku "retry 3 kali" mengubah gangguan kecil menjadi pemadaman total karena amplifikasi trafik 3x–9x.',
    solution:
      'Envoy menegakkan `retry_budget` tingkat cluster (maks 20% request aktif boleh berupa retry) bersama backoff ber-jitter.',
    outcome:
      'Error sesaat sembuh otomatis sementara gangguan panjang gagal cepat tanpa melelehkan server.',
    steps: {
      'rm-1': {
        shortLabel: 'Backoff + Jitter',
        title: 'Exponential Backoff dengan Full Jitter & Retry Budget',
        description:
          'Percobaan 1 gagal `503`. Client menunggu `random(0, 200ms)`, lalu `random(0, 400ms)`, serta membatasi retry di bawah 10% total trafik.',
        keyIdea: 'Retry Budget menghentikan retry otomatis jika >10% request gagal — melindungi server yang sedang berjuang pulih.',
      },
    },
  },
  'secret-management': {
    title: 'Secret Management (Vault & Secrets Manager)',
    subtitle: 'Menyimpan, menyuntikkan, mengaudit, dan merotasi password database serta API key secara aman.',
    learningObjectives: [
      'Mengapa file .env dan commit Git rawan membocorkan kredensial',
      'Secrets Manager terpusat (AWS Secrets Manager / HashiCorp Vault)',
      'Kredensial dinamis berumur pendek & rotasi tanpa downtime',
    ],
    explanation:
      'Secret Management memusatkan penyimpanan terenkripsi, kontrol akses, audit log, dan rotasi otomatis kredensial sensitif (password DB, API key, private key TLS) memakai HashiCorp Vault atau AWS Secrets Manager. Aplikasi membuktikan identitasnya via IAM/OIDC alih-alih file `.env` statis.\n\nBayangkan Secret Management seperti kartu kunci digital hotel: alih-alih memberi setiap tamu kunci master besi permanen yang tetap berbahaya jika hilang, resepsionis (Vault) memberi kartu akses sementara yang otomatis mati saat jam checkout dan mencatat setiap pintu yang dibuka.',
    coreMechanics: [
      'Auth Identitas Platform: Pod membuktikan dirinya lewat AWS IAM Role atau Kubernetes ServiceAccount JWT.',
      'Dynamic Secrets: Vault membuat user Postgres baru berumur 1 jam (`v-app-9a2f`) dan menghapusnya otomatis.',
      'Rotasi Dua-Kunci Tanpa Downtime: Jaga kunci `current` dan `next` tetap aktif selama masa transisi rotasi.',
    ],
    whenToUse: [
      'Selalu gunakan Secrets Manager di staging & produksi; pasang `gitleaks` pre-commit hook di laptop developer.',
    ],
    whenToAvoid: [
      'Jangan memanggil Secrets Manager pada setiap HTTP request masuk — cache secret di memori selama beberapa menit.',
    ],
    tradeoffs: [
      {
        aspect: 'Keamanan vs Ketergantungan Startup',
        pros: 'Nol secret hardcoded, audit log lengkap, dan rotasi kunci tanpa sakit kepala.',
        cons: 'Jika Vault mati saat pod baru menyala, pod baru gagal boot (atasi dengan HA cluster & agent cache lokal).',
      },
    ],
    problem:
      'Mengganti password database bersama secara manual sering memicu outage saat ada 1 service yang lupa diperbarui.',
    solution:
      'Secrets Manager bergantian memutar dua user (`user_a`, `user_b`), memperbarui satu sementara aplikasi memakai yang lain.',
    outcome:
      'Kepatuhan keamanan terjaga dan rotasi kredensial berjalan mulus tanpa memutus koneksi aktif.',
    steps: {
      'sm-1': {
        shortLabel: 'Vault Lease',
        title: 'Menyuntikkan & merotasi secret berumur pendek saat runtime',
        description:
          'Aplikasi login ke Vault/Secrets Manager memakai identitas IAM/K8s dan menerima kredensial DB berumur 1 jam yang otomatis berotasi.',
        keyIdea: 'Perlakukan setiap secret sebagai sesuatu yang sementara: masa berlaku pendek + rotasi otomatis membatasi dampak kebocoran.',
      },
    },
  },
  'payment-platform-glossary': {
    title: 'Istilah & Arsitektur Payment Platform',
    subtitle: 'Alur uang lengkap & istilah wajib FinTech: Gateway, PSP, Acquirer, Merchant, MDR, Settlement, Chargeback, Refund, KYC, Open/Close Amount & Negative Confirmation.',
    learningObjectives: [
      'Alur Uang: Merchant -> Payment Gateway -> PSP -> Acquirer',
      'Open Amount vs Close Amount & Negative Confirmation',
      'MDR (Merchant Discount Rate), Settlement, Refund & Chargeback',
      'KYC (Know Your Customer) & pencegahan penipuan',
    ],
    explanation:
      'Platform Pembayaran mengatur perpindahan uang elektronik melalui empat aktor utama — Merchant, Payment Gateway, PSP, dan Acquirer — yang diatur oleh kepatuhan KYC, validasi nominal (Open vs Close Amount), protokol konfirmasi (Positive vs Negative Confirmation), pencairan dana (Settlement) dikurangi biaya MDR, serta pembalikan transaksi (Refund & Chargeback).\n\nBayangkan Payment Platform seperti penyelenggaraan konser musik: **Merchant** adalah band yang menjual tiket; **Payment Gateway** adalah mesin pemindai kartu yang aman; **PSP** adalah promotor lengkap yang mengurus cek penipuan, struk, dan pembayaran; **Acquirer** adalah bank penampung uang; **MDR** adalah potongan biaya promotor; **Settlement** adalah transfer hasil bersih ke band setelah konser; **Refund** adalah band mengembalikan uang tiket secara sukarela; dan **Chargeback** adalah bank kartu kredit menarik paksa uang kembali karena penonton melapor penipuan!',
    coreMechanics: [
      'Merchant / Payment Gateway / PSP / Acquirer: Merchant = penjual; Gateway = jalur enkripsi/tokenisasi kartu; PSP (Stripe/Midtrans/Xendit) = platform orkestrasi lengkap; Acquirer = bank berlisensi yang terhubung ke jaringan kartu/BI-FAST.',
      'Open Amount vs Close Amount: Close Amount mengunci nominal tagihan persis (mis. checkout belanja Rp150.000); Open Amount membebaskan pembayar mengetik nominal sendiri (mis. top-up e-wallet atau donasi).',
      'Negative Confirmation: Pola konfirmasi di mana tidak adanya pesan penolakan (NACK) dalam batas waktu tertentu dianggap sebagai sukses (wajib didampingi rekonsiliasi harian EOD!).',
      'MDR (Merchant Discount Rate) & Settlement: MDR adalah potongan biaya transaksi (mis. 0,7%–2,9%); Settlement adalah pencairan dana bersih ke rekening Merchant (biasanya T+1 atau T+2 hari kerja).',
      'Refund vs Chargeback & KYC: Refund diajukan sukarela oleh Merchant; Chargeback adalah penarikan paksa oleh bank penerbit akibat sengketa nasabah (+ denda). KYC (Know Your Customer) memverifikasi identitas Merchant/pengguna untuk mencegah pencucian uang.',
    ],
    whenToUse: [
      'Selalu gunakan Close Amount untuk invoice belanja & Virtual Account berharga tetap; gunakan Open Amount hanya untuk top-up, tip, atau donasi.',
      'Jika terhubung ke rail yang memakai Negative Confirmation, wajib jalankan rekonsiliasi file settlement harian otomatis.',
    ],
    whenToAvoid: [
      'Jangan aktifkan pencairan dana (Settlement) sebelum proses KYC Merchant tuntas, dan jangan samakan Chargeback dengan Refund biasa di pembukuan akuntansi.',
    ],
    tradeoffs: [
      {
        aspect: 'PSP Agregator vs Koneksi Langsung ke Acquirer',
        pros: 'Memakai PSP (Midtrans, Xendit, Stripe) memberi integrasi cepat banyak metode bayar dan webhook seragam.',
        cons: 'Integrasi langsung ke Acquirer bisa menekan biaya MDR di volume raksasa, namun butuh sertifikasi bank berbulan-bulan.',
      },
    ],
    problem:
      'Menghubungkan puluhan bank, e-wallet, dan jaringan kartu secara langsung memaksa merchant menangani aturan nominal, negative confirmation, dan file rekonsiliasi yang berbeda-beda.',
    solution:
      'PSP menyatukan tokenisasi Gateway, verifikasi KYC, validasi VA Close/Open Amount, perhitungan MDR otomatis, dan rekonsiliasi Settlement T+1 di balik satu API.',
    outcome:
      'Merchant bisa menerima pembayaran dalam hitungan hari dengan pembukuan rapi untuk settlement, refund, dan chargeback.',
    steps: {
      'pay-1': {
        shortLabel: 'Alur Checkout',
        title: 'Merchant, Payment Gateway, PSP & Acquirer',
        description:
          'Merchant (toko) mengirim data bayar lewat Payment Gateway (jalur aman terenkripsi) ke PSP (Stripe/Midtrans/Xendit), yang meneruskannya ke Acquirer (bank pemroses dana merchant).',
        keyIdea: 'Gateway = pipa enkripsi checkout; PSP = platform pembayaran lengkap; Acquirer = bank penampung dana merchant.',
      },
      'pay-2': {
        shortLabel: 'Nominal & Konfirmasi',
        title: 'Open vs Close Amount & Negative Confirmation',
        description:
          'Close Amount mengunci nominal persis (Rp150.000). Open Amount membiarkan user mengisi nominal bebas (top-up/donasi). Negative Confirmation menganggap transaksi sukses jika tidak ada penolakan dalam batas waktu tertentu.',
        keyIdea: 'Selalu pakai Close Amount untuk invoice agar tidak kurang bayar, dan utamakan Positive Confirmation (webhook + cek status) dibanding Negative Confirmation.',
      },
      'pay-3': {
        shortLabel: 'Settlement & Sengketa',
        title: 'KYC, MDR, Settlement, Refund & Chargeback',
        description:
          'Merchant diverifikasi lewat KYC. Saat Settlement (T+1/T+2), dana cair dikurangi MDR (0,7%–2,9%). Pengembalian sukarela oleh merchant adalah Refund; penarikan paksa oleh bank akibat komplain nasabah adalah Chargeback.',
        keyIdea: 'Refund = pengembalian sukarela oleh Merchant; Chargeback = penarikan paksa oleh Bank Penerbit (+ biaya penalti ke Merchant).',
      },
    },
  },
};
