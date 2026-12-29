// ============================================================
// Storage Service — POS Warung BizPoint
// Kompatibel dengan struktur data dan localStorage aplikasi lama.
// ============================================================

export const STORAGE_KEYS = {
  MENU: 'warung_bizpoint_menu_v2',
  MATERIALS: 'warung_bizpoint_materials_v1',
  ORDERS: 'warung_bizpoint_orders_v1',
  TABLES: 'warung_bizpoint_tables_v1',
  SESSION: 'warung_bizpoint_session_v1',
};

const MENU_IMAGE_PATH_PATTERN =
  /^images\/menu\/[a-z0-9 _-]+\.(png|jpe?g|webp|svg)$/i;

const MENU_IMAGE_FALLBACKS = {
  'Mie Instan': 'images/menu/mie-instan.jpg',
  'Minuman & Kopi': 'images/menu/minuman-kopi.jpg',
  Rokok: 'images/menu/rokok.jpg',
  Kelontongan: 'images/menu/kelontongan.jpg',
  Obat: 'images/menu/obat.jpg',
};

let initialMenuData = [];
let initialMaterialData = [];

export const INITIAL_TABLES = Array.from({ length: 12 }, (_, index) => ({
  id: index + 1,
  nama: `Meja ${String(index + 1).padStart(2, '0')}`,
  status: 'Kosong',
  orderId: null,
}));

async function fetchJsonFile(path) {
  const response = await fetch(path, { cache: 'no-cache' });

  if (!response.ok) {
    throw new Error(`Gagal memuat ${path}: HTTP ${response.status}`);
  }

  return response.json();
}

function readStoredArray(key) {
  const raw = localStorage.getItem(key);

  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error(`Data localStorage ${key} tidak valid:`, error);
    return [];
  }
}

function initializeStoredData(key, initialData) {
  if (localStorage.getItem(key) === null) {
    localStorage.setItem(key, JSON.stringify(initialData));
  }
}

async function initStorage() {
  const [menuFile, materialFile] = await Promise.all([
    fetchJsonFile('/data/menu.json'),
    fetchJsonFile('/data/bahan-baku.json'),
  ]);

  if (!menuFile || !Array.isArray(menuFile.products)) {
    throw new Error(
      'Format data/menu.json tidak valid: products harus berupa array.'
    );
  }

  if (!materialFile || !Array.isArray(materialFile.items)) {
    throw new Error(
      'Format data/bahan-baku.json tidak valid: items harus berupa array.'
    );
  }

  initialMenuData = menuFile.products;
  initialMaterialData = materialFile.items;

  initializeStoredData(STORAGE_KEYS.MENU, initialMenuData);
  initializeStoredData(STORAGE_KEYS.MATERIALS, initialMaterialData);
  initializeStoredData(STORAGE_KEYS.ORDERS, []);
  initializeStoredData(STORAGE_KEYS.TABLES, INITIAL_TABLES);

  return {
    menuCount: initialMenuData.length,
    materialCount: initialMaterialData.length,
  };
}

// Semua halaman POS harus menunggu appReady sebelum membaca data awal.
export const appReady = initStorage();

// ============================================================
// GAMBAR PRODUK
// ============================================================

export function getValidMenuImageSource(source) {
  if (typeof source !== 'string') return null;

  const trimmed = source.trim();

  if (MENU_IMAGE_PATH_PATTERN.test(trimmed)) {
    return trimmed;
  }

  try {
    const url = new URL(trimmed);

    if (
      url.protocol !== 'https:' ||
      !url.hostname ||
      url.username ||
      url.password
    ) {
      return null;
    }

    return url.href;
  } catch {
    return null;
  }
}

export function isValidMenuImagePath(path) {
  return getValidMenuImageSource(path) !== null;
}

export function getMenuFallbackImagePath(item) {
  return (
    MENU_IMAGE_FALLBACKS[item?.kategori] ||
    MENU_IMAGE_FALLBACKS.Kelontongan
  );
}

export function getMenuImagePath(item) {
  return (
    getValidMenuImageSource(item?.gambar) ||
    getMenuFallbackImagePath(item)
  );
}

// URL khusus untuk aset di folder public React.
export function getMenuImageUrl(item) {
  const imagePath = getMenuImagePath(item);

  if (imagePath.startsWith('images/')) {
    return `/${imagePath}`;
  }

  return imagePath;
}

// ============================================================
// KATALOG PRODUK
// ============================================================

export function getMenu() {
  return readStoredArray(STORAGE_KEYS.MENU);
}

export function saveMenu(menuList) {
  if (!Array.isArray(menuList)) {
    throw new TypeError('saveMenu membutuhkan array barang.');
  }

  localStorage.setItem(
    STORAGE_KEYS.MENU,
    JSON.stringify(menuList)
  );
}

// ============================================================
// BAHAN BAKU DAN PERLENGKAPAN
// ============================================================

export function getMaterials() {
  return readStoredArray(STORAGE_KEYS.MATERIALS);
}

export function saveMaterials(items) {
  if (!Array.isArray(items)) {
    throw new TypeError('saveMaterials membutuhkan array bahan baku.');
  }

  localStorage.setItem(
    STORAGE_KEYS.MATERIALS,
    JSON.stringify(items)
  );
}

// ============================================================
// TRANSAKSI DAN ANTREAN DAPUR
// ============================================================

export function getOrders() {
  return readStoredArray(STORAGE_KEYS.ORDERS);
}

export function saveOrders(orderList) {
  if (!Array.isArray(orderList)) {
    throw new TypeError('saveOrders membutuhkan array transaksi.');
  }

  localStorage.setItem(
    STORAGE_KEYS.ORDERS,
    JSON.stringify(orderList)
  );
}

// ============================================================
// MEJA FOODCOURT
// ============================================================

export function getTables() {
  return readStoredArray(STORAGE_KEYS.TABLES);
}

export function saveTables(tableList) {
  if (!Array.isArray(tableList)) {
    throw new TypeError('saveTables membutuhkan array meja.');
  }

  localStorage.setItem(
    STORAGE_KEYS.TABLES,
    JSON.stringify(tableList)
  );
}

// ============================================================
// RESET DATA DEMO
// ============================================================

export function resetAllData() {
  if (initialMenuData.length === 0) {
    throw new Error(
      'Katalog awal belum siap. Tunggu appReady sebelum reset.'
    );
  }

  localStorage.setItem(
    STORAGE_KEYS.MENU,
    JSON.stringify(initialMenuData)
  );

  localStorage.setItem(
    STORAGE_KEYS.MATERIALS,
    JSON.stringify(initialMaterialData)
  );

  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify([]));
  localStorage.setItem(
    STORAGE_KEYS.TABLES,
    JSON.stringify(INITIAL_TABLES)
  );
}

// ============================================================
// UTILITAS
// ============================================================

export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) =>
    `&#${character.charCodeAt(0)};`
  );
}

export function formatRupiah(amount) {
  return `Rp${Number(amount || 0).toLocaleString('id-ID')}`;
}

export function generateOrderId() {
  const orders = getOrders();
  const nextNumber = orders.length + 1;

  return `ORD-${String(nextNumber).padStart(3, '0')}`;
}
