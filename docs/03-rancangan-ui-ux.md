# 03. Rancangan UI/UX

## 1. Prinsip Desain

- **Konteks operasional:** layar Kasir mengutamakan pencarian produk, pemilihan varian, keranjang, dan checkout.
- **Keterbacaan:** status stok dan status pesanan menggunakan label teks yang jelas, bukan warna saja.
- **Konsistensi:** tombol, form, badge, modal, dan navigasi menggunakan gaya visual bersama dari `css/global.css`.
- **Efisiensi:** fungsi utama tiap role ditampilkan pada dashboard role masing-masing.
- **Responsif:** layout menggunakan CSS Grid/Flexbox dan media query yang telah tersedia; hasilnya tetap perlu diuji pada ukuran perangkat nyata.

## 2. Gaya Visual Saat Ini

- Warna utama hijau warkop (`--primary: #2d5a3c`).
- Latar utama krem muda (`--bg-main: #f4f1ea`).
- Aksen oranye (`--accent: #d97706`).
- Kartu putih dengan radius dan bayangan ringan.
- Tipografi sistem (`Segoe UI`, system-ui, sans-serif).

## 3. Wireframe Low-Fidelity Berbasis Struktur Halaman

Wireframe berikut adalah representasi struktur/layout, bukan screenshot atau mockup visual final.

### A. Login (`login.html`)

```text
┌────────────────────────────────────────────────────┐
│              AREA ILUSTRASI  │  LOGO USAHA         │
│                              │  Judul Sistem       │
│                              │  Form Username      │
│                              │  Form Password      │
│                              │  Tombol Masuk       │
│                              │  Akun Demo 3 Role   │
└────────────────────────────────────────────────────┘
```

### B. Kasir (`kasir.html`)

```text
┌────────────────────────────────────────────────────────────┐
│ Logo/Nama Usaha       Transaksi | Meja | Riwayat      Keluar│
├──────────────────────────────────────┬─────────────────────┤
│ Filter Kategori                      │ Pesanan Aktif       │
│ Pencarian Produk                     │ Dine-in/Takeaway    │
│                                      │ Pilih Meja          │
│ ┌────────┐ ┌────────┐ ┌────────┐     │ Daftar Keranjang    │
│ │Produk 1│ │Produk 2│ │Produk 3│     │ Total Tagihan       │
│ └────────┘ └────────┘ └────────┘     │ Pembayaran          │
│ ┌────────┐ ┌────────┐ ┌────────┐     │ Checkout            │
│ │Produk 4│ │Produk 5│ │Produk 6│     │                     │
│ └────────┘ └────────┘ └────────┘     │                     │
└──────────────────────────────────────┴─────────────────────┘
```

### C. Owner (`owner.html`)

```text
┌────────────────────────────────────────────────────────────┐
│ Logo/Nama Usaha       Kelola Menu & Stok | Laporan    Keluar│
├────────────────────────────────────────────────────────────┤
│ KPI Omzet | KPI Profit | Jumlah Transaksi | Alert Inventaris│
├────────────────────────────────────────────────────────────┤
│ Filter Kategori / Pencarian        Reset / Tambah Barang    │
│                                                            │
│ Tabel Produk: Kode | Foto | Nama | Stok | Harga | Aksi     │
│                                                            │
│ Modal Tambah/Edit dan Modal Restok                          │
└────────────────────────────────────────────────────────────┘
```

### D. Dapur (`dapur.html`)

```text
┌────────────────────────────────────────────────────────────┐
│ Kitchen Display System                              Keluar  │
├────────────────────────────────────────────────────────────┤
│ Menunggu Dimasak | Sedang Diproses | Selesai                │
├────────────────────────────────────────────────────────────┤
│ Filter: Aktif | Menunggu | Dimasak | Selesai                │
├────────────────────────┬───────────────────────────────────┤
│ Tiket Pesanan           │ Tiket Pesanan                     │
│ No. Order / Meja        │ No. Order / Meja                  │
│ Item dan Varian         │ Item dan Catatan                  │
│ Tombol Mulai Masak      │ Tombol Selesai                    │
└────────────────────────┴───────────────────────────────────┘
```

## 4. Perilaku dan Umpan Balik Antarmuka

- Kartu produk yang tidak aktif atau stoknya belum diverifikasi tidak dapat dipilih untuk transaksi.
- Owner melihat stok sesuai satuan operasional: rokok dalam batang pada form dan tampilan, mie dalam pcs/bungkus utuh, minuman saset dalam sachet utuh.
- Pilihan varian rokok eceran hanya tersedia jika harga eceran produk lebih dari nol.
- Varian Mie `Lain-lain` meminta harga, jumlah mie, dan catatan komposisi untuk Dapur.
- Dapur menampilkan pesanan masak/seduh beserta varian dan catatan.
- Toast digunakan untuk memberi umpan balik hasil aksi atau validasi.

## 5. Aksesibilitas Dasar

Checklist yang perlu dipenuhi dan diuji:

- Setiap input mempunyai `<label>` yang terkait melalui `for` dan `id`.
- Tombol memiliki teks yang menjelaskan aksi.
- Status tidak hanya dibedakan dengan warna.
- Kontras teks dan latar cukup terbaca.
- Form dapat dioperasikan dengan keyboard.
- Fokus keyboard terlihat.
- Tabel memiliki header kolom yang jelas.
- Gambar informatif memiliki teks alternatif yang sesuai.

## 6. Mockup Visual Final

Mockup visual final belum dilampirkan pada dokumen ini. Gunakan screenshot dari halaman Login, Owner, Kasir, dan Dapur pada browser sebagai bukti tampilan final, lalu tempatkan pada laporan atau lampiran presentasi. Jangan menyebut wireframe teks di atas sebagai mockup final.


Catatan navigasi: `index.html` merupakan pintu masuk website dan mengarahkan
pengunjung ke `beranda.html`. Form autentikasi tersedia pada `login.html`.
Kredensial akun simulasi dijelaskan pada halaman Bantuan, bukan melalui tombol
pengisian otomatis di halaman Login.
