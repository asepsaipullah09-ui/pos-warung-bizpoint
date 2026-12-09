// ============================================================================
// Pusat Data Sampel Katalog Warkop Mang Ujang & Manajemen localStorage
// ============================================================================

const STORAGE_KEYS = {
  MENU: 'warung_bizpoint_menu_v1',
  ORDERS: 'warung_bizpoint_orders_v1',
  TABLES: 'warung_bizpoint_tables_v1',
  SESSION: 'warung_bizpoint_session_v1'
};

const MENU_IMAGE_PATH_PATTERN =
  /^images\/menu\/[a-z0-9 _-]+\.(png|jpe?g|webp|svg)$/i;

const MENU_IMAGE_FALLBACKS = {
  'Mie Instan': 'images/menu/mie-instan.jpg',
  'Minuman & Kopi': 'images/menu/minuman-kopi.jpg',
  Rokok: 'images/menu/rokok.jpg',
  Kelontongan: 'images/menu/kelontongan.jpg',
  Obat: 'images/menu/obat.jpg'
};

function getValidMenuImageSource(source) {
  if (typeof source !== 'string') return null;
  const trimmed = source.trim();
  if (MENU_IMAGE_PATH_PATTERN.test(trimmed)) return trimmed;

  try {
    const url = new URL(trimmed);
    if (url.protocol !== 'https:' || !url.hostname || url.username || url.password) return null;
    return url.href;
  } catch {
    return null;
  }
}

function isValidMenuImagePath(path) {
  return getValidMenuImageSource(path) !== null;
}

function getMenuFallbackImagePath(item) {
  return MENU_IMAGE_FALLBACKS[item.kategori] || MENU_IMAGE_FALLBACKS.Kelontongan;
}

function getMenuImagePath(item) {
  return getValidMenuImageSource(item.gambar) || getMenuFallbackImagePath(item);
}

// 20 Item Sampel Representatif (Mewakili 5 Kategori & Semua Varian Harga)
const INITIAL_MENU_DATA = [
  // --- 1. MIE INSTAN (Mentah, Masak Biasa, Masak + Telur) ---
  { id: 'MMK-001', nama: 'Mie Goreng', kategori: 'Mie Instan', satuan: 'Pcs', isi: 24, stok: 36, stokMin: 24, modal: 3100, modalEceran: 0, hargaMentah: 5500, hargaEceran: 0, hargaMasak: 8000, hargaTelur: 12000, bisaMasak: true, status: 'Aktif' },
  { id: 'MMK-002', nama: 'Mie Soto', kategori: 'Mie Instan', satuan: 'Pcs', isi: 24, stok: 30, stokMin: 24, modal: 3100, modalEceran: 0, hargaMentah: 5500, hargaEceran: 0, hargaMasak: 8000, hargaTelur: 12000, bisaMasak: true, status: 'Aktif' },
  { id: 'MMK-003', nama: 'Mie Rendang', kategori: 'Mie Instan', satuan: 'Pcs', isi: 24, stok: 20, stokMin: 24, modal: 3100, modalEceran: 0, hargaMentah: 5500, hargaEceran: 0, hargaMasak: 8000, hargaTelur: 12000, bisaMasak: true, status: 'Aktif' }, // Contoh stok menipis
  { id: 'MMK-004', nama: 'Pop Mie', kategori: 'Mie Instan', satuan: 'Cup', isi: 12, stok: 24, stokMin: 12, modal: 4500, modalEceran: 0, hargaMentah: 4000, hargaEceran: 0, hargaMasak: 8000, hargaTelur: 0, bisaMasak: true, status: 'Aktif' },

  // --- 2. MINUMAN & KOPI (Sachet Mentah vs Seduh Panas/Es) ---
  { id: 'MMK-005', nama: 'Kapal Api Mix', kategori: 'Minuman & Kopi', satuan: 'Sachet', isi: 10, stok: 40, stokMin: 20, modal: 1500, modalEceran: 0, hargaMentah: 2000, hargaEceran: 0, hargaMasak: 4000, hargaTelur: 0, bisaMasak: true, status: 'Aktif' },
  { id: 'MMK-006', nama: 'Good Day Cappuccino', kategori: 'Minuman & Kopi', satuan: 'Sachet', isi: 10, stok: 32, stokMin: 20, modal: 2000, modalEceran: 0, hargaMentah: 3000, hargaEceran: 0, hargaMasak: 5000, hargaTelur: 0, bisaMasak: true, status: 'Aktif' },
  { id: 'MMK-007', nama: 'Nutri Sari', kategori: 'Minuman & Kopi', satuan: 'Sachet', isi: 10, stok: 50, stokMin: 30, modal: 1400, modalEceran: 0, hargaMentah: 2000, hargaEceran: 0, hargaMasak: 4000, hargaTelur: 0, bisaMasak: true, status: 'Aktif' },
  { id: 'MMK-008', nama: 'Extrajoss', kategori: 'Minuman & Kopi', satuan: 'Sachet', isi: 12, stok: 36, stokMin: 24, modal: 1400, modalEceran: 0, hargaMentah: 2000, hargaEceran: 0, hargaMasak: 4000, hargaTelur: 0, bisaMasak: true, status: 'Aktif' },
  { id: 'MMK-009', nama: 'Tora Moca', kategori: 'Minuman & Kopi', satuan: 'Sachet', isi: 10, stok: 0, stokMin: 10, modal: 900, modalEceran: 0, hargaMentah: 2000, hargaEceran: 0, hargaMasak: 4000, hargaTelur: 0, bisaMasak: true, status: 'Expired / Tidak Tersedia' }, // Contoh Expired

  // --- 3. ROKOK (Bungkus & Eceran Batang) ---
  { id: 'RKK-001', nama: 'Samsu', kategori: 'Rokok', satuan: 'Bungkus', isi: 12, stok: 25, stokMin: 20, modal: 19500, modalEceran: 1625, hargaMentah: 22000, hargaEceran: 2000, hargaMasak: 0, hargaTelur: 0, bisaMasak: false, status: 'Aktif' },
  { id: 'RKK-002', nama: 'Surya 16', kategori: 'Rokok', satuan: 'Bungkus', isi: 16, stok: 22, stokMin: 20, modal: 35000, modalEceran: 2188, hargaMentah: 38000, hargaEceran: 2500, hargaMasak: 0, hargaTelur: 0, bisaMasak: false, status: 'Aktif' },
  { id: 'RKK-003', nama: 'Mild 16', kategori: 'Rokok', satuan: 'Bungkus', isi: 16, stok: 18, stokMin: 35, modal: 35200, modalEceran: 2200, hargaMentah: 38000, hargaEceran: 2500, hargaMasak: 0, hargaTelur: 0, bisaMasak: false, status: 'Aktif' }, // Contoh stok menipis
  { id: 'RKK-004', nama: 'Marlboro Filter', kategori: 'Rokok', satuan: 'Bungkus', isi: 20, stok: 15, stokMin: 10, modal: 38000, modalEceran: 0, hargaMentah: 43000, hargaEceran: 0, hargaMasak: 0, hargaTelur: 0, bisaMasak: false, status: 'Aktif' }, // Hanya per bungkus

  // --- 4. KELONTONGAN ---
  { id: 'KLT-001', nama: 'Aqua Tanggung', kategori: 'Kelontongan', satuan: 'Botol', isi: 24, stok: 24, stokMin: 12, modal: 2500, modalEceran: 0, hargaMentah: 4000, hargaEceran: 0, hargaMasak: 0, hargaTelur: 0, bisaMasak: false, status: 'Aktif' },
  { id: 'KLT-002', nama: 'Teh Pucuk', kategori: 'Kelontongan', satuan: 'Botol', isi: 12, stok: 18, stokMin: 10, modal: 3200, modalEceran: 0, hargaMentah: 5000, hargaEceran: 0, hargaMasak: 0, hargaTelur: 0, bisaMasak: false, status: 'Aktif' },
  { id: 'KLT-003', nama: 'Beng-beng Wafer', kategori: 'Kelontongan', satuan: 'Pcs', isi: 17, stok: 20, stokMin: 10, modal: 1800, modalEceran: 0, hargaMentah: 3000, hargaEceran: 0, hargaMasak: 0, hargaTelur: 0, bisaMasak: false, status: 'Aktif' },
  { id: 'KLT-004', nama: 'Susu Beruang', kategori: 'Kelontongan', satuan: 'Kaleng', isi: 1, stok: 15, stokMin: 10, modal: 9500, modalEceran: 0, hargaMentah: 12000, hargaEceran: 0, hargaMasak: 0, hargaTelur: 0, bisaMasak: false, status: 'Aktif' },

  // --- 5. OBAT ---
  { id: 'OBT-001', nama: 'Tolak Angin', kategori: 'Obat', satuan: 'Sachet', isi: 12, stok: 18, stokMin: 6, modal: 3500, modalEceran: 0, hargaMentah: 5000, hargaEceran: 0, hargaMasak: 0, hargaTelur: 0, bisaMasak: false, status: 'Aktif' },
  { id: 'OBT-002', nama: 'Promag', kategori: 'Obat', satuan: 'Butir', isi: 10, stok: 20, stokMin: 10, modal: 900, modalEceran: 0, hargaMentah: 1500, hargaEceran: 0, hargaMasak: 0, hargaTelur: 0, bisaMasak: false, status: 'Aktif' },
  { id: 'OBT-003', nama: 'Bodrex', kategori: 'Obat', satuan: 'Butir', isi: 10, stok: 15, stokMin: 10, modal: 1100, modalEceran: 0, hargaMentah: 2000, hargaEceran: 0, hargaMasak: 0, hargaTelur: 0, bisaMasak: false, status: 'Aktif' }
];

// Data awal 12 meja foodcourt Warkop Mang Ujang
const INITIAL_TABLES = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1,
  nama: `Meja ${String(i + 1).padStart(2, '0')}`,
  status: 'Kosong', // 'Kosong' | 'Terisi'
  orderId: null
}));

// Inisialisasi data ke localStorage jika belum ada
function initStorage() {
  if (!localStorage.getItem(STORAGE_KEYS.MENU)) {
    localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(INITIAL_MENU_DATA));
  }
  if (!localStorage.getItem(STORAGE_KEYS.ORDERS)) {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify([]));
  }
  if (!localStorage.getItem(STORAGE_KEYS.TABLES)) {
    localStorage.setItem(STORAGE_KEYS.TABLES, JSON.stringify(INITIAL_TABLES));
  }
}

// --- CRUD MENU / BARANG ---
function getMenu() {
  initStorage();
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.MENU)) || [];
}

function saveMenu(menuList) {
  localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(menuList));
}

// --- CRUD TRANSAKSI & ANTREAN DAPUR ---
function getOrders() {
  initStorage();
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.ORDERS)) || [];
}

function saveOrders(orderList) {
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orderList));
}

// --- CRUD MEJA FOODCOURT ---
function getTables() {
  initStorage();
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.TABLES)) || [];
}

function saveTables(tableList) {
  localStorage.setItem(STORAGE_KEYS.TABLES, JSON.stringify(tableList));
}

// --- RESET DATA KE KONDISI AWAL ---
function resetAllData() {
  localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(INITIAL_MENU_DATA));
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify([]));
  localStorage.setItem(STORAGE_KEYS.TABLES, JSON.stringify(INITIAL_TABLES));
}

// --- HELPER FORMAT RUPIAH & ID TRANSAKSI ---
function formatRupiah(angka) {
  return 'Rp' + Number(angka || 0).toLocaleString('id-ID');
}

function generateOrderId() {
  const orders = getOrders();
  const nextNum = orders.length + 1;
  return `ORD-${String(nextNum).padStart(3, '0')}`;
}

// Jalankan inisialisasi otomatis saat file dimuat
initStorage();