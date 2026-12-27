# 04. Rencana dan Catatan Pengujian

## 1. Lingkungan Pengujian

- Browser desktop.
- Server lokal, contoh `python3 -m http.server 8000`.
- Data awal dibaca dari file JSON.
- Data operasional disimpan pada `localStorage`.

## 2. Pengujian yang Telah Dilaporkan Berhasil

Hasil di bawah berdasarkan pengujian manual yang dilaporkan oleh pengelola aplikasi pada sesi pengembangan, bukan hasil eksekusi otomatis.

| ID | Skenario | Hasil yang dilaporkan |
|---|---|---|
| T-01 | Owner membuka dashboard dan melihat katalog. | Berhasil |
| T-02 | Produk aktif dengan stok `null` diberi status Belum Diverifikasi. | Berhasil |
| T-03 | Produk Tidak Dijual tetap mempertahankan statusnya. | Berhasil |
| T-04 | Owner mengisi stok aktual dan Kasir dapat melihat produk tersebut. | Berhasil |
| T-05 | Transaksi menghasilkan struk, mengurangi stok, masuk riwayat, dan tampil dalam laporan. | Berhasil |
| T-06 | Input stok rokok ditampilkan dalam batang; panah menambah/mengurangi satu batang. | Berhasil |
| T-07 | Varian rokok eceran hanya muncul untuk produk dengan harga eceran. | Berhasil |
| T-08 | Katalog Kasir kembali tampil setelah perbaikan penanganan stok belum diverifikasi. | Berhasil |
| T-09 | Varian Mie Lain-lain dapat dimasukkan dengan harga, jumlah mie, dan catatan. | Berhasil |
| T-10 | Input stok Mie menggunakan bilangan bulat. | Berhasil |
| T-11 | Input stok Minuman & Kopi menggunakan bilangan bulat. | Berhasil |

## 3. Skenario yang Masih Harus Diuji

| ID | Skenario | Hasil yang diharapkan | Status |
|---|---|---|---|
| T-12 | Login dengan role yang benar. | Pengguna diarahkan ke dashboard role yang tepat. | Berhasil: login Owner, Kasir, dan Dapur |
| T-13 | Membuka dashboard role lain tanpa izin. | Sistem mengarahkan kembali ke halaman yang sesuai. | Belum diuji ulang akhir |
| T-14 | Menjual rokok eceran satu batang. | Stok berkurang tepat satu batang. | Berhasil dilaporkan |
| T-15 | Menjual rokok satu bungkus. | Stok berkurang satu bungkus sesuai isi per pack. | Perlu regresi akhir |
| T-16 | Restok rokok satu bungkus. | Tampilan batang bertambah sesuai isi per bungkus. | Perlu regresi akhir |
| T-17 | Transaksi Mie Masak Biasa, Masak + Telur, dan Mentah. | Harga, pengurangan stok, dan routing Dapur sesuai. | Perlu regresi akhir |
| T-18 | Transaksi Kopi Mentah dan Seduh. | Harga benar; stok sachet berkurang satu. | Perlu regresi akhir |
| T-19 | Varian Mie Lain-lain. | Harga manual masuk ke total; jumlah mie mengurangi stok sebanyak input; catatan masuk ke Dapur. | Perlu regresi akhir |
| T-20 | Pembayaran tunai kurang dari total. | Checkout ditolak. | Belum diuji ulang akhir |
| T-21 | Data bertahan setelah browser di-refresh pada origin yang sama. | Data `localStorage` tetap tersedia. | Belum diuji ulang akhir |
| T-22 | Dua tab pada browser/origin sama. | Perubahan antrean yang menggunakan event `storage` diperbarui pada tab lain. | Belum diuji ulang akhir |
| T-23 | Tampilan pada lebar 360 px dan 390 px. | Tidak ada elemen utama terpotong atau bertumpuk. | Parsial: 390 px berhasil; 360 px belum diuji |
| T-24 | Tampilan pada tablet sekitar 768 px. | Layout tetap terbaca dan dapat dioperasikan. | Berhasil: 768 px |
| T-25 | Tampilan desktop. | Katalog, keranjang, tabel, dan navigasi dapat digunakan. | Berhasil: 1280 px |
| T-26 | Nilai stok kosong, negatif, pecahan yang tidak diizinkan, dan jumlah tidak valid. | Validasi menolak nilai yang tidak sah. | Perlu regresi akhir |

## 4. Pemeriksaan Teknis

Perintah yang pernah dijalankan pada repository:

```bash
node --check js/storage.js
node --check js/kasir.js
node --check js/owner.js
node --check js/dapur.js
git diff --check
```

Pada pemeriksaan sebelum commit `ff9679e`, seluruh perintah tersebut dilaporkan selesai tanpa error.

## 5. Bukti Pengujian untuk Laporan

Sediakan screenshot berikut dari browser ketika pengujian final dilakukan:

1. Login dengan tiga pilihan role.
2. Dashboard Owner dan tabel inventaris.
3. Modal Edit stok rokok, mie, dan minuman.
4. Tampilan pilihan varian pada Kasir.
5. Keranjang dan struk transaksi.
6. Riwayat transaksi dan laporan Owner.
7. Antrean Dapur pada status Menunggu, Dimasak, dan Selesai.
8. Tampilan responsif pada ponsel atau emulator browser.

Simpan screenshot dengan nama yang konsisten, misalnya `T-01-login.png`, `T-02-owner.png`, dan seterusnya.


## 6. Pengujian Halaman Informasi

| ID | Skenario | Hasil yang diharapkan | Status |
|---|---|---|---|
| T-27 | Membuka Bantuan dan FAQ. | Panduan dan jawaban tampil. | Berhasil: halaman Bantuan tampil |
| T-28 | Membuka Kontak. | Nama usaha dan lokasi tampil. | Berhasil: halaman Kontak dan datanya tampil |
| T-29 | Membuka halaman 404. | Pesan dan navigasi tampil. | Berhasil: halaman 404 tampil |
| T-30 | Menggunakan tautan Bantuan dan Kontak. | Semua tautan membuka halaman benar. | Perlu diuji |


## 7. Pengujian Perubahan Rute Awal dan Login

| ID | Skenario | Hasil yang diharapkan | Status |
|---|---|---|---|
| T-31 | Membuka `index.html`. | Pengunjung diarahkan ke Beranda. | Perlu diuji |
| T-32 | Membuka `login.html`. | Form login tampil tanpa tombol akun demo. | Perlu diuji |
| T-33 | Klik Masuk Sistem dari halaman publik. | Halaman `login.html` terbuka. | Perlu diuji |
| T-34 | Logout dari dashboard. | Pengguna diarahkan ke `login.html`. | Perlu diuji |
| T-35 | Login gagal. | Pesan kesalahan tampil dan tautan Bantuan tersedia. | Perlu diuji |
