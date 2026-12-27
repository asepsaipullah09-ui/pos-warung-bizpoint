# POS Warung BizPoint — WARMINDO Warkop Tri Sekawan

Aplikasi Point of Sale (POS) berbasis web untuk membantu pencatatan transaksi dan pengelolaan operasional WARMINDO Warkop Tri Sekawan di Foodcourt Bizpoint, Cikupa, Kabupaten Tangerang.

> **Status proyek:** aplikasi simulasi untuk Project Praktikum Desain Web (Modul 10). Data operasional disimpan di browser menggunakan `localStorage`; aplikasi ini tidak menggunakan database server.

## Latar Belakang

Sebelum aplikasi digunakan, transaksi penjualan tidak dicatat satu per satu. Data barang dicatat secara berkala setiap bulan. Kondisi tersebut menyulitkan pemilik untuk menelusuri riwayat transaksi dan melihat omzet maupun estimasi keuntungan secara terstruktur.

POS Warung BizPoint dibuat untuk mulai mencatat transaksi sejak aplikasi digunakan, mengelola katalog dan stok, mengatur antrean pesanan yang perlu disiapkan, serta menampilkan laporan berdasarkan transaksi yang tercatat di aplikasi. Aplikasi tidak mengarang riwayat penjualan sebelum pencatatan digital dimulai.

## Aktor dan Hak Akses

| Aktor | Fungsi utama |
|---|---|
| Owner | Mengelola katalog, harga, status dan stok barang; melihat ringkasan serta laporan transaksi. |
| Kasir | Mencari produk, memilih varian, mengelola keranjang, memilih layanan/meja dan pembayaran, menyelesaikan transaksi, serta melihat riwayat dan struk. |
| Dapur/Barista | Melihat pesanan yang perlu disiapkan, menyaring antrean, dan mengubah status pesanan dari Menunggu menjadi Dimasak lalu Selesai. |

Akun demo dan pemeriksaan role berada di `js/auth.js`. Kredensial demo ditujukan untuk simulasi kelas, bukan autentikasi produksi.

## Fitur Utama

- Login simulasi dengan tiga role.
- Katalog produk dengan pencarian dan filter kategori.
- Pengelolaan produk dan stok oleh Owner.
- Pencatatan transaksi, pilihan Dine-in/Takeaway, 12 meja, pembayaran Tunai/QRIS, dan struk.
- Riwayat transaksi Kasir dan laporan Owner.
- Antrean Dapur untuk item yang perlu dimasak atau diseduh.
- Varian produk sesuai data katalog, termasuk rokok eceran hanya untuk produk yang memiliki harga eceran.
- Data awal katalog dimuat dari JSON dan perubahan operasional disimpan ke `localStorage`.

## Data Awal

- `data/menu.json`: 151 catatan produk; 143 berstatus Aktif dan 8 berstatus Tidak Dijual pada saat audit migrasi.
- `data/bahan-baku.json`: 45 catatan bahan baku/perlengkapan.
- Stok awal produk yang belum dihitung secara fisik disimpan sebagai `null`. Owner harus memasukkan stok aktual sebelum produk dapat dijual.
- Angka stok minimum dari file sumber tidak dianggap sebagai stok aktual.

## Teknologi

- HTML
- CSS
- JavaScript native
- JSON
- Browser `localStorage`

## Struktur Repository

```text
pos-warung-bizpoint/
├── beranda.html
├── profil.html
├── bantuan.html
├── kontak.html
├── 404.html
├── index.html
├── login.html
├── kasir.html
├── owner.html
├── dapur.html
├── css/
│   ├── global.css
│   ├── beranda.css
│   ├── informasi.css
│   ├── login.css
│   ├── kasir.css
│   ├── owner.css
│   └── dapur.css
├── js/
│   ├── storage.js
│   ├── auth.js
│   ├── kasir.js
│   ├── owner.js
│   └── dapur.js
├── data/
│   ├── menu.json
│   └── bahan-baku.json
└── docs/
    ├── MIGRASI_KATALOG.md
    ├── 01-analisis-kebutuhan.md
    ├── 02-sitemap-user-flow.md
    ├── 03-rancangan-ui-ux.md
    ├── 04-rencana-pengujian.md
    └── 05-batasan-teknis.md
```

## Halaman Informasi Usaha

- `beranda.html`: halaman publik untuk memperkenalkan WARMINDO Warkop Tri Sekawan.
- `profil.html`: profil usaha, konteks studi kasus, dan dokumentasi lapangan.
- `bantuan.html`: panduan dan FAQ Owner, Kasir, dan Dapur.
- `kontak.html`: informasi identitas dan lokasi usaha.
- `404.html`: halaman alamat yang tidak ditemukan.
- `index.html`: pintu masuk website yang mengarahkan pengunjung ke Beranda.
- `login.html`: login simulasi untuk Owner, Kasir, dan Dapur/Barista.

Buka `http://localhost:8000/beranda.html` untuk melihat halaman Beranda.

## Menjalankan Aplikasi

Jalankan server lokal dari root repository. Contoh menggunakan Python:

```bash
python3 -m http.server 8000
```

Buka `http://localhost:8000/index.html` di browser. Jangan membuka file HTML langsung melalui `file://`, karena `storage.js` memuat katalog JSON menggunakan `fetch()`.

## Akun Demo

Lihat akun yang disediakan di bagian demo pada halaman login. Kredensial simulasi saat ini disimpan di `js/auth.js` dan jangan digunakan untuk akun atau data sensitif.

## Dokumentasi Project

- [Analisis Kebutuhan](docs/01-analisis-kebutuhan.md)
- [Sitemap dan User Flow](docs/02-sitemap-user-flow.md)
- [Rancangan UI/UX](docs/03-rancangan-ui-ux.md)
- [Rencana Pengujian](docs/04-rencana-pengujian.md)
- [Batasan Teknis](docs/05-batasan-teknis.md)
- [Dokumentasi Lapangan](docs/06-dokumentasi-lapangan.md)
- [Panduan Migrasi Katalog](docs/MIGRASI_KATALOG.md)

## Catatan Penting

`localStorage` menyimpan data pada browser dan origin yang sama. Data tidak otomatis tersinkronisasi ke perangkat lain. Aplikasi ini sesuai untuk simulasi project tanpa database, tetapi bukan sistem POS multi-perangkat untuk operasional produksi.
