# 05. Arsitektur Ringkas dan Batasan Teknis

## 1. Arsitektur

Aplikasi menggunakan pola front-end statis multi-halaman:

```text
HTML pages
(index, kasir, owner, dapur)
        │
        ├── CSS (global dan per halaman)
        │
        └── JavaScript
             ├── auth.js     — login simulasi dan role
             ├── storage.js  — JSON dan localStorage
             ├── kasir.js    — transaksi dan struk
             ├── owner.js    — katalog, stok, laporan
             └── dapur.js    — antrean dan status dapur

JSON awal
  ├── data/menu.json
  └── data/bahan-baku.json

Penyimpanan browser
  └── localStorage
```

## 2. Alur Penyimpanan

1. `storage.js` mengambil `data/menu.json` dan `data/bahan-baku.json` melalui `fetch()`.
2. Halaman menunggu Promise `appReady` sebelum merender data.
3. Jika key penyimpanan belum ada, data awal JSON disalin ke `localStorage`.
4. Perubahan katalog, meja, transaksi, dan sesi disimpan melalui fungsi yang disediakan `storage.js`.

## 3. Batasan `localStorage`

- Data tersimpan pada profil browser dan origin yang sama.
- Data tidak otomatis tersinkronisasi antarperangkat, browser, atau pengguna yang berbeda.
- Menghapus data situs/browser dapat menghapus data aplikasi.
- Penggunaan beberapa tab pada origin sama memiliki perilaku event `storage`, tetapi bukan pengganti layanan sinkronisasi server.
- Untuk demonstrasi, gunakan browser dan origin yang sama selama sesi pengujian.

## 4. Batasan Login

Akun demo disimpan di JavaScript dan password simulasi dapat dibaca dari source code. Proteksi role pada sisi front-end hanya untuk demonstrasi pembelajaran, bukan pengamanan aplikasi produksi.

## 5. Batasan Laporan

Laporan dihitung dari transaksi yang tersimpan setelah POS mulai dipakai. Data barang bulanan dari Excel bukan data transaksi, sehingga tidak bisa digunakan untuk merekonstruksi omzet atau keuntungan historis tanpa bukti transaksi.

## 6. Batasan Persediaan Bahan

- Stok produk yang belum diverifikasi disimpan sebagai `null`.
- File bahan baku awal memuat 45 catatan, tetapi jumlah stok aktualnya perlu diverifikasi.
- Pada varian Mie `Lain-lain`, jumlah mie dicatat untuk mengurangi stok mie dan catatan komposisi dikirim ke Dapur. Stok telur belum dipotong otomatis.

## 7. Cara Menjalankan

Dari root repository:

```bash
python3 -m http.server 8000
```

Lalu buka `http://localhost:8000/index.html`. `fetch()` untuk JSON tidak diandalkan ketika halaman dibuka langsung menggunakan `file://`.


## 8. Rute Halaman

- `index.html` mengarahkan pengunjung ke halaman Beranda.
- `beranda.html` menjadi halaman publik utama.
- `login.html` digunakan untuk autentikasi simulasi.
- Tombol Masuk Sistem dan proses logout mengarah ke `login.html`.
