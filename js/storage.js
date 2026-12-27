// ============================================================================
// Penyimpanan POS Warung WARMINDO Warkop Tri Sekawan
// Katalog awal dibaca dari JSON, sedangkan perubahan operasional disimpan
// pada localStorage sesuai ketentuan project Praktikum Web Desain.
// ============================================================================

const STORAGE_KEYS = {
  MENU: 'warung_bizpoint_menu_v2',
  MATERIALS: 'warung_bizpoint_materials_v1',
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

let INITIAL_MENU_DATA = [];
let INITIAL_MATERIAL_DATA = [];

async function fetchJsonFile(path) {
  const response = await fetch(path, { cache: 'no-cache' });
  if (!response.ok) {
    throw new Error(`Gagal memuat ${path}: HTTP ${response.status}`);
  }
  return response.json();
}

function getValidMenuImageSource(source) {
  if (typeof source !== 'string') return null;
  const trimmed = source.trim();
  if (MENU_IMAGE_PATH_PATTERN.test(trimmed)) return trimmed;

  try {
    const url = new URL(trimmed);
    if (url.protocol !== 'https:' || !url.hostname || url.username || url.password) {
      return null;
    }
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

const INITIAL_TABLES = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1,
  nama: `Meja ${String(i + 1).padStart(2, '0')}`,
  status: 'Kosong',
  orderId: null
}));

async function initStorage() {
  const [menuFile, materialFile] = await Promise.all([
    fetchJsonFile('data/menu.json'),
    fetchJsonFile('data/bahan-baku.json')
  ]);

  if (!menuFile || !Array.isArray(menuFile.products)) {
    throw new Error('Format data/menu.json tidak valid: properti products harus berupa array.');
  }
  if (!materialFile || !Array.isArray(materialFile.items)) {
    throw new Error('Format data/bahan-baku.json tidak valid: properti items harus berupa array.');
  }

  INITIAL_MENU_DATA = menuFile.products;
  INITIAL_MATERIAL_DATA = materialFile.items;

  // Versi key MENU dinaikkan ke v2 agar data sampel 20 produk dari versi lama
  // tidak tertimpa atau tercampur dengan katalog baru.
  if (!localStorage.getItem(STORAGE_KEYS.MENU)) {
    localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(INITIAL_MENU_DATA));
  }
  if (!localStorage.getItem(STORAGE_KEYS.MATERIALS)) {
    localStorage.setItem(STORAGE_KEYS.MATERIALS, JSON.stringify(INITIAL_MATERIAL_DATA));
  }
  if (!localStorage.getItem(STORAGE_KEYS.ORDERS)) {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify([]));
  }
  if (!localStorage.getItem(STORAGE_KEYS.TABLES)) {
    localStorage.setItem(STORAGE_KEYS.TABLES, JSON.stringify(INITIAL_TABLES));
  }

  return {
    menuCount: INITIAL_MENU_DATA.length,
    materialCount: INITIAL_MATERIAL_DATA.length
  };
}

// Semua halaman yang membutuhkan data katalog harus menunggu appReady.
const appReady = initStorage();

// --- CRUD KATALOG BARANG ---
function getMenu() {
  const raw = localStorage.getItem(STORAGE_KEYS.MENU);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error('Data katalog localStorage tidak valid:', error);
    return [];
  }
}

function saveMenu(menuList) {
  if (!Array.isArray(menuList)) {
    throw new TypeError('saveMenu membutuhkan array barang.');
  }
  localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(menuList));
}

// --- CRUD BAHAN BAKU / PERLENGKAPAN ---
function getMaterials() {
  const raw = localStorage.getItem(STORAGE_KEYS.MATERIALS);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error('Data bahan baku localStorage tidak valid:', error);
    return [];
  }
}

function saveMaterials(items) {
  if (!Array.isArray(items)) {
    throw new TypeError('saveMaterials membutuhkan array bahan baku.');
  }
  localStorage.setItem(STORAGE_KEYS.MATERIALS, JSON.stringify(items));
}

// --- CRUD TRANSAKSI & ANTREAN DAPUR ---
function getOrders() {
  const raw = localStorage.getItem(STORAGE_KEYS.ORDERS);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error('Data transaksi localStorage tidak valid:', error);
    return [];
  }
}

function saveOrders(orderList) {
  if (!Array.isArray(orderList)) {
    throw new TypeError('saveOrders membutuhkan array transaksi.');
  }
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orderList));
}

// --- CRUD MEJA FOODCOURT ---
function getTables() {
  const raw = localStorage.getItem(STORAGE_KEYS.TABLES);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error('Data meja localStorage tidak valid:', error);
    return [];
  }
}

function saveTables(tableList) {
  if (!Array.isArray(tableList)) {
    throw new TypeError('saveTables membutuhkan array meja.');
  }
  localStorage.setItem(STORAGE_KEYS.TABLES, JSON.stringify(tableList));
}

// --- RESET DATA DEMO ---
function resetAllData() {
  if (!INITIAL_MENU_DATA.length) {
    throw new Error('Katalog awal belum siap. Tunggu appReady sebelum reset.');
  }
  localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(INITIAL_MENU_DATA));
  localStorage.setItem(STORAGE_KEYS.MATERIALS, JSON.stringify(INITIAL_MATERIAL_DATA));
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify([]));
  localStorage.setItem(STORAGE_KEYS.TABLES, JSON.stringify(INITIAL_TABLES));
}

// --- AMANKAN TEKS SEBELUM MASUK innerHTML ---
function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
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
