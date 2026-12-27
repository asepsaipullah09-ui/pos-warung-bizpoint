# 01. Analisis Kebutuhan Sistem

## 1. Identitas Studi Kasus

- **Nama sistem:** POS Warung BizPoint
- **Objek studi kasus:** WARMINDO Warkop Tri Sekawan
- **Lokasi usaha:** Foodcourt Bizpoint, Cikupa, Kabupaten Tangerang, Banten
- **Jenis sistem:** Point of Sale (POS) dan pengelolaan antrean pesanan
- **Pengguna sistem:** Owner, Kasir, dan Dapur/Barista

## 2. Latar Belakang dan Permasalahan

Berdasarkan keterangan pemilik usaha:

1. Penjualan sebelumnya tidak dicatat satu per satu pada setiap transaksi.
2. Data barang dicatat setiap bulan.
3. File Excel yang menjadi sumber migrasi merupakan data barang bulan sebelumnya, bukan riwayat penjualan.
4. Karena transaksi tidak dicatat, riwayat transaksi digital dan laporan omzet/keuntungan dari transaksi sebelumnya belum tersedia.
5. Pemilik sedang berada di Kuningan ketika usaha beroperasi di Tangerang, sehingga sistem perlu membantu pencatatan yang dapat diperiksa melalui aplikasi pada lingkungan browser yang digunakan.

**Dampak masalah:** informasi penjualan per transaksi sulit ditelusuri, rekap omzet dan estimasi laba tidak dapat dihitung dari riwayat digital yang belum ada, dan perubahan stok perlu dicatat dengan lebih konsisten.

## 3. Tujuan Sistem

1. Mencatat transaksi penjualan sejak POS mulai digunakan.
2. Menyediakan katalog produk berdasarkan data barang usaha.
3. Memperbarui stok berdasarkan barang yang dijual dan stok yang ditambahkan.
4. Memisahkan transaksi yang perlu dimasak/diseduh dari barang yang langsung diserahkan.
5. Menampilkan riwayat transaksi dan ringkasan laporan untuk Owner.

## 4. Ruang Lingkup

### Termasuk dalam ruang lingkup

- Login simulasi dengan tiga role.
- Katalog, pencarian, dan filter kategori.
- Tambah, edit, hapus, dan restok produk oleh Owner.
- Transaksi Kasir, keranjang, varian produk, Dine-in/Takeaway, pemilihan meja, Tunai/QRIS, dan struk.
- Riwayat transaksi dan laporan Owner.
- Antrean Dapur serta perubahan status pesanan.
- Pemuatan data awal dari JSON dan penyimpanan perubahan di `localStorage`.

### Di luar ruang lingkup saat ini

- Sinkronisasi data otomatis antarperangkat atau antarbrowser.
- Database server dan autentikasi produksi.
- Pembayaran QRIS terintegrasi otomatis dengan penyedia pembayaran; konfirmasi pembayaran dilakukan oleh petugas.
- Riwayat penjualan sebelum penggunaan POS.
- Pengurangan stok telur otomatis untuk catatan komposisi varian khusus; catatan komposisi diteruskan kepada Dapur.

## 5. Aktor dan Kebutuhan

### Owner

**Kebutuhan:** mengetahui katalog dan kondisi stok, memperbarui harga/status/stok, serta melihat hasil transaksi.

**Fungsi:**
- Melihat ringkasan omzet, estimasi profit, jumlah transaksi, dan peringatan inventaris.
- Melihat serta mencari katalog produk.
- Menambah, mengedit, menghapus, dan melakukan restok produk.
- Melihat laporan transaksi.

### Kasir

**Kebutuhan:** menemukan barang dengan cepat, mencatat pesanan dan pembayaran, serta memberikan struk.

**Fungsi:**
- Mencari dan memfilter barang.
- Memilih varian produk dan menambahkannya ke keranjang.
- Memilih layanan Dine-in atau Takeaway dan meja untuk Dine-in.
- Memilih Tunai atau QRIS dan memproses checkout.
- Melihat riwayat transaksi dan mencetak ulang struk.

### Dapur/Barista

**Kebutuhan:** menerima pesanan yang perlu diproses dan mengetahui statusnya.

**Fungsi:**
- Melihat antrean pesanan masak/seduh.
- Memfilter Menunggu, Dimasak, dan Selesai.
- Mengubah status pesanan sesuai proses kerja.
- Membaca varian dan catatan pesanan.

## 6. Kebutuhan Fungsional

| ID | Kebutuhan |
|---|---|
| FR-01 | Sistem menyediakan login simulasi untuk Owner, Kasir, dan Dapur. |
| FR-02 | Sistem mengarahkan pengguna sesuai role dan membatasi akses halaman berdasarkan role. |
| FR-03 | Sistem memuat katalog produk dari `data/menu.json`. |
| FR-04 | Kasir dapat mencari dan memfilter produk. |
| FR-05 | Kasir dapat memilih varian, jumlah, layanan, meja, dan metode pembayaran. |
| FR-06 | Sistem memvalidasi stok sebelum item dimasukkan ke keranjang dan sebelum checkout. |
| FR-07 | Sistem menyimpan transaksi dan rincian item ke `localStorage`. |
| FR-08 | Sistem mengurangi stok produk sesuai varian/jumlah yang terjual. |
| FR-09 | Sistem menampilkan struk dan riwayat transaksi. |
| FR-10 | Owner dapat melakukan CRUD produk dan restok. |
| FR-11 | Owner dapat melihat laporan transaksi yang telah tercatat. |
| FR-12 | Dapur dapat melihat pesanan yang memerlukan proses masak/seduh dan memperbarui statusnya. |

## 7. Kebutuhan Nonfungsional

- Antarmuka menggunakan Bahasa Indonesia.
- Halaman dapat digunakan pada desktop dan perlu diuji pada tablet/ponsel.
- Formulir memiliki label dan validasi masukan dasar.
- Navigasi antarhalaman dan antarbagian harus jelas.
- Data awal bersumber dari data barang usaha, bukan data rekaan.
- Aplikasi berjalan tanpa database sesuai ketentuan Modul 10.

## 8. Sumber Data dan Aturan Data

- `data/menu.json` memuat 151 catatan produk: 143 Aktif dan 8 Tidak Dijual pada audit migrasi.
- `data/bahan-baku.json` memuat 45 catatan bahan baku/perlengkapan.
- `stok: null` berarti stok fisik belum diverifikasi. Nilai tersebut tidak boleh ditafsirkan sebagai nol maupun stok minimum.
- Stok produk harus diverifikasi oleh Owner sebelum transaksi.
- Riwayat transaksi hanya dimulai sejak POS digunakan; tidak dibuat mundur berdasarkan data katalog bulanan.

## 9. Asumsi dan Batasan

Data operasional disimpan pada `localStorage` browser. Karena itu, penyimpanan ini tidak menyediakan sinkronisasi server antarperangkat. Fitur login merupakan simulasi role untuk keperluan pembelajaran, bukan mekanisme keamanan produksi.
