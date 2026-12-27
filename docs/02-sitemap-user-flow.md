# 02. Sitemap dan User Flow

## 1. Sitemap Saat Ini

```text
POS Warung BizPoint
│
├── beranda.html — Beranda publik
├── profil.html — Profil usaha
├── bantuan.html — Panduan dan FAQ
├── kontak.html — Informasi lokasi usaha
├── 404.html — Halaman tidak ditemukan
│
├── index.html — Pintu masuk / redirect ke Beranda
├── login.html — Login Simulasi
│   ├── Login Owner      → owner.html
│   ├── Login Kasir      → kasir.html
│   └── Login Dapur      → dapur.html
│
├── owner.html — Dashboard Owner
│   ├── Ringkasan KPI
│   ├── Kelola Menu & Stok
│   │   ├── Daftar / Cari / Filter Produk
│   │   ├── Tambah / Edit / Hapus Produk
│   │   └── Restok Produk
│   └── Laporan Penjualan
│
├── kasir.html — Dashboard Kasir
│   ├── Transaksi POS
│   │   ├── Katalog / Cari / Filter
│   │   ├── Pilih Varian
│   │   ├── Keranjang
│   │   ├── Dine-in / Takeaway / Pilih Meja
│   │   ├── Tunai / QRIS
│   │   └── Struk
│   ├── Denah Meja
│   └── Riwayat Hari Ini
│
└── dapur.html — Dashboard Dapur/Barista
    ├── Statistik Antrean
    ├── Antrean Aktif
    ├── Menunggu
    ├── Dimasak
    └── Selesai
```

## 2. User Flow Owner

```text
Login Owner
   ↓
Dashboard Owner
   ↓
Pilih Kelola Menu & Stok
   ↓
Cari / Filter Produk
   ↓
Tambah, Edit, Hapus, atau Restok
   ↓
Simpan perubahan ke localStorage
   ↓
Lihat ringkasan inventaris
   ↓
Pilih Laporan Penjualan
   ↓
Lihat transaksi dan estimasi keuntungan
```

## 3. User Flow Kasir

```text
Login Kasir
   ↓
Buka Transaksi POS
   ↓
Cari / Filter Produk
   ↓
Pilih Produk
   ↓
Pilih Varian (jika tersedia)
   ↓
Masukkan ke Keranjang
   ↓
Pilih Dine-in atau Takeaway
   ↓
Pilih Meja (jika Dine-in)
   ↓
Pilih Tunai atau QRIS
   ↓
Validasi pembayaran dan stok
   ↓
Checkout
   ├── Simpan transaksi
   ├── Kurangi stok produk
   ├── Tampilkan struk
   └── Kirim item masak/seduh ke antrean Dapur
```

## 4. User Flow Dapur/Barista

```text
Login Dapur
   ↓
Lihat antrean aktif
   ↓
Buka tiket pesanan
   ↓
Baca nama item, varian, meja, dan catatan
   ↓
Ubah status Menunggu → Dimasak
   ↓
Siapkan pesanan
   ↓
Ubah status Dimasak → Selesai
```

## 5. Alur Data Ringkas

- Katalog awal dibaca dari `data/menu.json` ketika `appReady` dijalankan.
- Bahan baku/perlengkapan awal dibaca dari `data/bahan-baku.json`.
- Perubahan katalog dan transaksi disimpan menggunakan key `localStorage` yang didefinisikan dalam `js/storage.js`.
- Item yang perlu dimasak/diseduh ditandai pada data transaksi dan ditampilkan di `dapur.html`.
- Perubahan `localStorage` dapat diketahui tab lain pada origin/browser yang sama melalui event `storage`; mekanisme ini bukan sinkronisasi lintas perangkat.

## 6. Halaman Standar Modul 10: Pemetaan

| Jenis halaman pada Modul 10 | Pemetaan POS Warung BizPoint | Status |
|---|---|---|
| Beranda / Landing Page | `beranda.html` | Ada |
| Tentang Sistem / Profil | `profil.html` | Ada |
| Login Simulasi | `login.html` | Ada |
| Dashboard Administrator | `owner.html` | Ada |
| Dashboard Pengguna Utama | Tidak dibuat sebagai akun pelanggan; transaksi pelanggan dilayani Kasir. | Adaptasi berdasarkan ruang lingkup |
| Dashboard Petugas | `dapur.html` dan `kasir.html` sesuai peran operasional. | Ada |
| Daftar Data | Katalog Owner/Kasir, riwayat, antrean. | Ada |
| Detail Data | Detail produk/varian melalui modal dan detail transaksi/struk. | Ada dalam bentuk komponen/modal |
| Formulir | Login, form produk, input transaksi/pembayaran. | Ada |
| Pengelolaan Data | CRUD katalog dan restok pada Owner. | Ada |
| Status / Riwayat | Riwayat Kasir dan status antrean Dapur. | Ada |
| Profil Pengguna | Belum ada halaman profil khusus. | Belum ada |
| Notifikasi / Pesan | Toast dan status antrean tersedia; halaman notifikasi khusus belum ada. | Parsial |
| Bantuan / FAQ | `bantuan.html` | Ada |
| Kontak | `kontak.html` | Ada |
| Halaman 404 | `404.html` | Ada; perlu dukungan hosting untuk otomatis ditampilkan. |

**Catatan:** Tabel standar Modul 10 dipetakan ke kebutuhan POS. Halaman pelanggan, profil, atau notifikasi khusus tidak harus dipaksakan menjadi modul besar apabila kebutuhan sistem dapat dipenuhi dengan komponen yang lebih sederhana. Keputusan akhirnya perlu mengikuti instruksi dosen.
