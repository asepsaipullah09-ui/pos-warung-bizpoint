# Paket Migrasi Katalog POS Warung BizPoint

## Isi paket
- `data/menu.json`: 151 produk dari sheet Rokok, Kelontongan, Obat, dan Minuman + Makanan.
- `data/bahan-baku.json`: 45 bahan baku/perlengkapan yang dipisahkan dari barang dagangan.
- `js/storage.js`: versi pengelolaan data yang memuat JSON awal dan menyimpan perubahan ke localStorage.

## Aturan pemetaan
1. Kolom stok minimum dari Excel dipetakan ke `stokMin`, bukan ke `stok`.
2. Semua `stok` produk diisi `null` karena file sumber tidak berisi stok fisik aktual.
3. Produk yang ditandai expired/tidak disediakan diberi status `Tidak Dijual`.
4. Data bahan baku tidak dimasukkan ke katalog kasir.
5. Harga modal satuan dihitung dari modal pack dibagi isi pack bila nilai satuannya tidak disediakan; nilai sumber dan catatannya disimpan di properti `sumber` dan `catatanSumber`.
6. Harga jual per bungkus dan per batang rokok dipisahkan. Harga mentah dan harga masak minuman/mie juga dipisahkan.

## Cara memasang
1. Ekstrak isi ZIP ke root repository `pos-warung-bizpoint`.
2. Pastikan struktur akhirnya memiliki folder `data/` dan file `js/storage.js` yang baru.
3. Jalankan website melalui server lokal (misalnya VS Code Live Server atau `http://localhost/...`). Jangan membuka HTML dengan alamat `file://`, karena browser akan menolak `fetch()` file JSON.
4. **Penting:** `storage.js` baru menyediakan Promise `appReady`. Tiga file halaman harus menunggu Promise ini sebelum merender data:
   - `js/kasir.js`: ganti inisialisasi terakhir `renderMenuGrid(); populateTableDropdown();` dengan:

     ```js
     appReady
       .then(() => {
         renderMenuGrid();
         populateTableDropdown();
       })
       .catch((error) => {
         console.error(error);
         document.getElementById('menuGrid').textContent =
           'Katalog gagal dimuat. Periksa folder data dan jalankan melalui localhost.';
       });
     ```

   - `js/dapur.js`: ganti inisialisasi terakhir `renderKitchenTickets();` dengan:

     ```js
     appReady
       .then(renderKitchenTickets)
       .catch((error) => console.error('Gagal memuat data aplikasi:', error));
     ```

   - `js/owner.js`: ganti inisialisasi terakhir `refreshOwnerDashboard();` dengan:

     ```js
     appReady
       .then(refreshOwnerDashboard)
       .catch((error) => console.error('Gagal memuat data aplikasi:', error));
     ```

## Pengamanan stok belum dihitung
Jangan mengisi stok awal menggunakan angka stok minimum. Sebelum kasir boleh menjual item, Owner perlu memasukkan stok fisik saat ini lewat form Edit Barang.

Perubahan minimum yang diperlukan pada `js/kasir.js`:
- Di `renderMenuGrid()`, anggap `item.stok === null` sebagai `Stok belum dihitung` dan nonaktifkan kartu.
- Di `handleSelectMenu(itemId)`, hentikan proses jika `item.stok === null`, `item.stok <= 0`, atau `item.status !== 'Aktif'`.
- Di awal `processCheckout()`, validasi ulang semua item dalam cart agar stok tidak null dan jumlahnya cukup sebelum mengurangi stok.

Perubahan minimum pada `js/owner.js`:
- Tampilkan `Belum dihitung` ketika `m.stok === null`, bukan menampilkannya sebagai 0.
- Jangan masukkan stok yang belum dihitung ke perhitungan barang menipis.
- Tolak proses `confirmRestock()` untuk item dengan stok `null`; Owner harus mengisi stok fisik pertama kali melalui Edit Barang.
- Saat mengisi form edit, gunakan `item.stok ?? ''` untuk input stok.

Perubahan pada `owner.html`:
- Ubah opsi status kedua menjadi `<option value="Tidak Dijual">Tidak Dijual / Expired</option>` agar status yang ada di JSON tidak berubah tanpa sengaja saat diedit.

## Migrasi localStorage
`STORAGE_KEYS.MENU` dinaikkan dari `warung_bizpoint_menu_v1` menjadi `warung_bizpoint_menu_v2`. Dengan demikian, 20 data contoh lama tidak menimpa katalog baru. Riwayat transaksi, meja, dan sesi tidak dihapus.
