import type { LessonTranslation } from './types';

export const LESSONS_ID_PART7: Record<string, LessonTranslation> = {
  'payment-actors': {
    title: 'Merchant, Payment Gateway, PSP & Acquirer',
    subtitle: 'Memahami peran masing-masing pihak saat pelanggan menekan tombol "Bayar" — dari toko online hingga bank penerima.',
    learningObjectives: [
      'Peran Merchant vs Payment Gateway',
      'Apa saja yang ditangani PSP (Stripe, Midtrans, Xendit)',
      'Peran Acquirer (Bank Pemroses) & Jaringan Kartu',
    ],
    explanation:
      'Setiap transaksi pembayaran digital melewati empat aktor utama: Merchant (toko atau penjual), Payment Gateway (pintu masuk aman untuk mengenkripsi data kartu), PSP atau Payment Service Provider (pengelola metode bayar dan cek penipuan), serta Acquirer (bank berlisensi yang menerima dan mencairkan dana).\n\nBayangkan penyelenggaraan konser: Merchant adalah band yang menjual tiket; Payment Gateway adalah mesin pemindai tiket yang aman di pintu masuk; PSP adalah promotor yang mengurus struk dan keamanan; dan Acquirer adalah brankas bank tempat uang tiket benar-benar masuk.',
    coreMechanics: [
      'Merchant: Pemilik produk & checkout UX, menanggung risiko komersial & chargeback.',
      'Payment Gateway: Mengisolasi nomor kartu mentah (PAN/CVV) dari server merchant lewat tokenisasi.',
      'PSP: Menggabungkan kartu, Virtual Account, QRIS, dan e-wallet di balik 1 API & webhook.',
      'Acquirer: Menilai risiko merchant dan terhubung langsung ke jaringan kliring bank/kartu.',
    ],
    whenToUse: [
      'Gunakan PSP lengkap (Stripe, Midtrans, Xendit) untuk 95% bisnis agar langsung mendapat Gateway + Acquirer dalam hitungan hari.',
    ],
    whenToAvoid: [
      'Jangan membangun brankas kartu PCI-DSS Level 1 sendiri kecuali Anda perusahaan pembayaran — selalu tokenisasi di Gateway/PSP.',
    ],
    tradeoffs: [
      {
        aspect: 'PSP Agregator vs Acquirer Langsung',
        pros: 'PSP memberi integrasi cepat dan banyak metode bayar sekaligus.',
        cons: 'Kontrak langsung dengan Acquirer bisa menekan MDR di skala raksasa, tapi butuh sertifikasi bank berbulan-bulan.',
      },
    ],
    problem:
      'Mengintegrasikan langsung 5 bank dan 4 e-wallet memaksa merchant merawat 9 protokol dan audit PCI berbeda.',
    solution:
      'PSP menokenisasi data kartu di Gateway dan mengarahkan transaksi ke Acquirer optimal di balik satu API.',
    outcome:
      'Merchant bisa live dalam hitungan hari dengan beban kepatuhan PCI minimal.',
    steps: {
      'pa-1': {
        shortLabel: '4 Aktor',
        title: '4 pemain utama di setiap pembayaran digital',
        description:
          'Merchant mengirim data checkout lewat Payment Gateway (pipa terenkripsi) ke PSP, yang meneruskannya ke Acquirer Bank.',
        keyIdea: 'Gateway = pipa enkripsi checkout; PSP = platform pembayaran lengkap; Acquirer = bank penampung dana merchant.',
      },
    },
  },
  'payment-open-close-amount': {
    title: 'Open Amount vs Close Amount',
    subtitle: 'Mengunci nominal invoice persis vs membebaskan pengguna mengisi nominal pada Virtual Account & QR.',
    learningObjectives: [
      'Close Amount (proteksi nominal invoice tepat)',
      'Open Amount (top-up, donasi, tagihan fleksibel)',
      'Mencegah kasus kurang bayar (underpayment) & lebih bayar',
    ],
    explanation:
      'Close Amount dan Open Amount adalah dua cara menentukan nominal pada kode pembayaran (seperti Virtual Account atau QRIS). Close Amount mengunci nominal tepat sesuai tagihan sehingga pembayaran dengan angka berbeda otomatis ditolak, sedangkan Open Amount membiarkan pembayar mengetik nominal sendiri.\n\nBayangkan Close Amount seperti mesin penjual minuman seharga Rp15.000 — mesin hanya menerima uang pas. Open Amount seperti loket isi ulang saldo atau kotak donasi di mana Anda bebas memasukkan Rp20.000 atau Rp500.000.',
    coreMechanics: [
      'Validasi Close Amount: Bank memeriksa `paid_amount === expected_amount` sebelum menyetujui transaksi.',
      'Validasi Open Amount: PSP mengkreditkan `paid_amount` secara dinamis dan mengirim nominal aktualnya di webhook.',
    ],
    whenToUse: [
      'Pakai Close Amount untuk checkout e-commerce, tiket pesawat, dan invoice SaaS bernominal tetap.',
      'Pakai Open Amount untuk top-up e-wallet, donasi/crowdfunding, dan QR statis kasir.',
    ],
    whenToAvoid: [
      'Jangan pakai Open Amount untuk pesanan e-commerce bernominal tetap — salah ketik 1 angka nol memicu tiket refund manual yang merepotkan.',
    ],
    tradeoffs: [
      {
        aspect: 'Fleksibilitas vs Kemudahan Rekonsiliasi',
        pros: 'Open Amount memungkinkan 1 nomor VA statis dipakai selamanya oleh user.',
        cons: 'Close Amount butuh nomor VA/order unik per checkout, namun menjamin nol kasus kurang bayar.',
      },
    ],
    problem:
      'Pengguna top-up e-wallet ingin 1 nomor VA permanen yang tersimpan di m-banking, sementara e-commerce butuh kecocokan invoice persis.',
    solution:
      'Dompet digital menerbitkan VA Open-Amount permanen per user, sedangkan checkout belanja memakai VA Close-Amount sekali pakai.',
    outcome:
      'Top-up berulang terasa mulus sekaligus menjaga akurasi tagihan belanja.',
    steps: {
      'oca-1': {
        shortLabel: 'Mode Nominal',
        title: 'Mengunci nominal invoice vs top-up fleksibel',
        description:
          'Pada Close Amount, VA dikunci persis Rp150.000. Pada Open Amount, user bebas transfer nominal berapa saja untuk isi saldo.',
        keyIdea: 'Gunakan Close Amount untuk pesanan berharga tetap agar tidak repot mengurus refund kurang bayar.',
      },
    },
  },
  'payment-negative-confirmation': {
    title: 'Negative Confirmation & Reconciliation',
    subtitle: 'Memahami protokol kliring silent-success vs webhook eksplisit, dan mengapa rekonsiliasi harian wajib.',
    learningObjectives: [
      'Positive Confirmation (ACK/Webhook eksplisit) vs Negative Confirmation',
      'Mengapa Negative Confirmation berisiko di jaringan tidak stabil',
      'Rekonsiliasi Settlement Akhir Hari (EOD) otomatis',
    ],
    explanation:
      'Positive Confirmation dan Negative Confirmation adalah dua cara memastikan status pembayaran. Positive Confirmation mewajibkan bukti konfirmasi sukses yang jelas sebelum pesanan dianggap lunas, sedangkan Negative Confirmation menganggap transaksi berhasil selama tidak ada pesan penolakan dalam batas waktu tertentu.\n\nBayangkan undangan yang bertuliskan "Balas hanya jika Anda tidak bisa datang": jika surat penolakan teman Anda hilang di jalan, Anda bisa salah mengira dia akan hadir. Karena itulah sistem pembayaran tetap melakukan pencocokan catatan harian (rekonsiliasi) di akhir hari.',
    coreMechanics: [
      'Positive Confirmation: Standar API modern (`PAID` / `FAILED` eksplisit).',
      'Negative Confirmation: Diam = dianggap sukses; wajib punya batas timeout ketat dan rekonsiliasi EOD.',
      'Three-Way Reconciliation: Cocokkan Ledger Internal vs Log Webhook PSP vs File Settlement Bank.',
    ],
    whenToUse: [
      'Selalu pakai Positive Confirmation untuk API baru; terapkan rekonsiliasi EOD otomatis saat terhubung ke rail bank yang memakai Negative Confirmation.',
    ],
    whenToAvoid: [
      'Jangan pernah langsung mengirim barang digital bernilai tinggi (kripto/voucher) hanya berdasar Negative Confirmation tanpa verifikasi status.',
    ],
    tradeoffs: [
      {
        aspect: 'Volume Pesan vs Kepastian',
        pros: 'Negative Confirmation memangkas 90%+ trafik pesan konfirmasi pada batch kliring.',
        cons: 'NACK yang hilang menciptakan status "lunas palsu" sampai tertangkap oleh rekonsiliasi.',
      },
    ],
    problem:
      'Jaringan kliring batch bank tidak mengirim ping "sukses" real-time untuk jutaan debit yang diproses.',
    solution:
      'PSP memperlakukan item batch tanpa penolakan secara provisional dan menjalankan rekonsiliasi EOD terhadap laporan settlement bank.',
    outcome:
      'Pembukuan keuangan tetap akurat meski berintegrasi dengan jalur perbankan lama.',
    steps: {
      'nc-1': {
        shortLabel: 'Neg Confirm',
        title: 'Tidak ada penolakan dalam T detik = dianggap sukses',
        description:
          'Bank hanya mengirim pesan jika transaksi GAGAL (NACK). Jika sunyi sampai batas waktu T, dianggap sukses — sehingga rekonsiliasi EOD wajib dijalankan!',
        keyIdea: 'Negative Confirmation menghemat bandwidth, tapi NACK yang hilang berisiko selisih saldo jika tanpa rekonsiliasi harian.',
      },
    },
  },
  'payment-mdr-settlement': {
    title: 'MDR & Settlement (T+1 / T+2)',
    subtitle: 'Bagaimana biaya transaksi (Merchant Discount Rate) dipotong dan dana bersih dicairkan ke merchant.',
    learningObjectives: [
      'Rincian MDR: Interchange + Scheme + margin PSP',
      'Perhitungan Gross vs Net Settlement',
      'Siklus pencairan (Real-time, T+1, T+2)',
    ],
    explanation:
      'MDR (Merchant Discount Rate) adalah biaya potongan per transaksi yang dikenakan kepada penjual untuk biaya layanan bank dan penyedia pembayaran. Settlement adalah proses pengiriman uang hasil penjualan bersih (setelah dipotong MDR dan pengembalian dana) ke rekening penjual sesuai jadwal, misalnya 1 atau 2 hari kerja.\n\nBayangkan berjualan di aplikasi pesan-antar makanan: jika pembeli membayar Rp100.000, platform memotong biaya layanan (MDR, misalnya Rp3.000), lalu mentransfer sisa Rp97.000 (Settlement) ke rekening restoran Anda keesokan harinya.',
    coreMechanics: [
      'Komponen MDR: Interchange Fee + Scheme Fee + Markup Acquirer/PSP.',
      'Cutoff Settlement: Transaksi sebelum 23:59 cair pada batch T+1/T+2 berikutnya.',
      'Rolling Reserve: Merchant berisiko tinggi mungkin ditahan 5–10% sementara sebagai cadangan chargeback.',
    ],
    whenToUse: [
      'Catat Gross, MDR, dan Net Settlement sebagai baris ledger double-entry terpisah agar tim keuangan mudah merekonsiliasi.',
    ],
    whenToAvoid: [
      'Jangan mencairkan dana sebelum status transaksi mencapai `CAPTURED`/`SETTLED` — hold otorisasi masih bisa kedaluwarsa.',
    ],
    tradeoffs: [
      {
        aspect: 'Payout Instan vs T+1/T+2',
        pros: 'Pencairan instan memperlancar arus kas merchant.',
        cons: 'Meningkatkan risiko jika chargeback datang berhari-hari kemudian — PSP biasanya mengenakan biaya ekstra untuk instant payout.',
      },
    ],
    problem:
      'Menghitung MDR secara manual lintas tarif kartu, QRIS, dan VA memicu selisih akuntansi di akhir bulan.',
    solution:
      'Setiap pembayaran masuk langsung mencatat entri Gross, MDR, Pajak, dan Net Payable ke dalam ledger immutable.',
    outcome:
      'Pencairan harian otomatis dengan rincian biaya yang transparan.',
    steps: {
      'ms-1': {
        shortLabel: 'MDR & Payout',
        title: 'Gross dikurangi MDR = Net Settlement',
        description:
          'Pelanggan bayar $100.00. Acquirer/PSP memotong MDR 2,9% + $0.30 ($3.20), lalu mencairkan $96.80 bersih di jadwal T+1.',
        keyIdea: 'Selalu simpan Gross, Biaya MDR, dan Net Settlement sebagai catatan ledger terpisah.',
      },
    },
  },
  'payment-refund-chargeback': {
    title: 'Refund vs Chargeback',
    subtitle: 'Pengembalian dana sukarela oleh merchant vs penarikan paksa oleh bank akibat sengketa penipuan.',
    learningObjectives: [
      'Full vs Partial Refund (serta Void sebelum settlement)',
      'Siklus Chargeback: Dispute -> Representment -> Arbitrase',
      'Dampak ke saldo merchant & batas rasio chargeback',
    ],
    explanation:
      'Refund adalah pengembalian dana secara sukarela oleh penjual kepada pembeli (misalnya karena barang batal dikirim), sedangkan Chargeback adalah penarikan dana secara paksa oleh bank penerbit kartu pembeli akibat laporan penipuan atau sengketa transaksi.\n\nBayangkan mengembalikan sepatu ke toko: Refund berarti Anda datang ke kasir dan toko dengan senang hati mengembalikan uang Anda. Chargeback berarti Anda menelepon bank kartu kredit untuk menarik paksa uang dari rekening toko — dan toko juga dikenai denda penalti.',
    coreMechanics: [
      'Void vs Refund: Void membatalkan otorisasi sebelum cair; Refund membalikkan transaksi yang sudah settle.',
      'Chargeback Representment: Merchant mengirim bukti resi kirim, log IP, dan bukti 3DS untuk membantah klaim.',
      'Batas Rasio: Melewati ~0,9%–1% rasio chargeback bulanan berisiko denda berat atau pemutusan akun oleh Visa/Mastercard.',
    ],
    whenToUse: [
      'Berikan Refund cepat saat pelanggan punya keluhan sah — refund Rp100rb jauh lebih murah daripada chargeback + denda Rp250rb.',
    ],
    whenToAvoid: [
      'Jangan pernah me-refund transaksi dua kali — lindungi endpoint refund dengan `Idempotency-Key` dan cek `refunded <= captured`.',
    ],
    tradeoffs: [
      {
        aspect: 'Friksi OTP vs Proteksi Fraud',
        pros: '3D Secure (OTP) mengalihkan tanggung jawab chargeback fraud dari Merchant ke Bank Penerbit.',
        cons: 'Langkah OTP tambahan sedikit menurunkan rasio konversi checkout.',
      },
    ],
    problem:
      'Penyalahgunaan kartu curian dan friendly fraud merugikan toko online berupa hilangnya barang plus denda chargeback.',
    solution:
      'Skoring fraud ML memblokir kartu berisiko sebelum capture, memicu 3DS bila perlu, dan menyusun bukti pengiriman otomatis.',
    outcome:
      'Menjaga merchant jauh di bawah ambang batas penalti jaringan kartu.',
    steps: {
      'rc-1': {
        shortLabel: 'Alur Sengketa',
        title: 'Refund sukarela vs Chargeback paksa',
        description:
          'Merchant menerbitkan Refund secara sukarela. Sebaliknya, Bank Penerbit memaksa Chargeback (+ biaya denda) saat pemegang kartu melapor sengketa.',
        keyIdea: 'Refund dimulai oleh Merchant; Chargeback dipaksa oleh Bank Penerbit dan merusak skor risiko merchant.',
      },
    },
  },
  'payment-kyc': {
    title: 'KYC (Know Your Customer)',
    subtitle: 'Memverifikasi identitas pengguna dan merchant demi kepatuhan anti-pencucian uang sebelum mencairkan dana.',
    learningObjectives: [
      'Verifikasi KYC (Individu) vs KYB (Perusahaan)',
      'Penyaringan sanksi/PEP & pemantauan transaksi AML',
      'Limit bertingkat & gerbang pencairan (payout gating)',
    ],
    explanation:
      'KYC (Know Your Customer) dan KYB (Know Your Business) adalah proses verifikasi identitas asli pengguna atau pemilik usaha menggunakan dokumen resmi dan pencocokan wajah sebelum mereka diizinkan bertransaksi penuh di platform keuangan.\n\nBayangkan membuka rekening bank di cabang: petugas meminta KTP asli dan mencocokkan wajah Anda sebelum menyerahkan kartu ATM — tujuannya agar pihak tidak bertanggung jawab tidak bisa memakai akun anonim untuk pencucian uang atau penipuan.',
    coreMechanics: [
      'OCR Dokumen + Liveness: Memastikan KTP/Paspor asli dan cocok dengan selfie kamera langsung.',
      'AML & Sanctions Screening: Mengecek nama terhadap daftar pantauan global (OFAC, PEP, PPATK/OJK).',
      'Progressive Onboarding: Izinkan uji coba sandbox segera, limit kecil di Tier 1, dan pencairan penuh setelah KYC disetujui.',
    ],
    whenToUse: [
      'Wajib diterapkan oleh regulator keuangan pada setiap e-wallet, marketplace, PSP, fintech lending, maupun exchange kripto.',
    ],
    whenToAvoid: [
      'Jangan pernah menyimpan scan KTP/paspor tanpa enkripsi di bucket publik — enkripsi at-rest dengan akses KMS ketat.',
    ],
    tradeoffs: [
      {
        aspect: 'Ketatnya Onboarding vs Konversi',
        pros: 'Memblokir sindikat penipuan dan menjaga lisensi pembayaran tetap patuh hukum.',
        cons: 'Meminta 5 dokumen di halaman pertama menurunkan pendaftar — gunakan level KYC bertahap.',
      },
    ],
    problem:
      'Review kepatuhan manual memakan waktu 5–7 hari sehingga banyak merchant baru batal mendaftar.',
    solution:
      'OCR + cek liveness otomatis menyetujui 85%+ pendaftar sah di bawah 60 detik sambil menandai kasus meragukan untuk review manusia.',
    outcome:
      'Aktivasi merchant super cepat dengan kepatuhan regulasi penuh.',
    steps: {
      'kyc-1': {
        shortLabel: 'Verifikasi & Kunci',
        title: 'Verifikasi identitas sebelum mengaktifkan settlement',
        description:
          'Merchant mengunggah KTP/NPWP. Pipeline KYC menjalankan OCR, liveness selfie, dan cek AML sebelum mengubah `payouts_enabled = true`.',
        keyIdea: 'Kunci pencairan dana di balik `kyc_status === APPROVED` — jangan pernah mencairkan uang keluar sebelum KYC lulus!',
      },
    },
  },
};
