import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import ResponsiveSidebar from '../../components/layout/ResponsiveSidebar';

import {
  appReady,
  getMenu,
  saveMenu,
  getOrders,
  saveOrders,
  getTables,
  saveTables,
  generateOrderId,
  getMenuImageUrl,
  getMenuFallbackImagePath,
  formatRupiah,
} from '../../services/storageService';

import {
  getCurrentSession,
  getDashboardPath,
  logoutUser,
} from '../../services/authService';

import VariantModal from '../../features/sales/VariantModal';
import ReceiptModal from '../../features/sales/ReceiptModal';

import '../../styles/legacy/global.css';
import '../../styles/legacy/kasir.css';

const TABS = [
  { id: 'pos', label: 'Transaksi POS' },
  { id: 'tables', label: 'Denah Meja (12)' },
  { id: 'history', label: 'Riwayat Transaksi' },
];

const CATEGORIES = [
  'Semua',
  'Mie Instan',
  'Minuman & Kopi',
  'Rokok',
  'Kelontongan',
  'Obat',
];

export default function CashierPage() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('pos');
  const [menu, setMenu] = useState([]);
  const [orders, setOrders] = useState([]);
  const [tables, setTables] = useState([]);
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [keyword, setKeyword] = useState('');
  const [cart, setCart] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [serviceType, setServiceType] = useState('Dine-in');
  const [tableId, setTableId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Tunai');
  const [cashReceived, setCashReceived] = useState('');
  const [qrisConfirmed, setQrisConfirmed] = useState(false);
  const [receiptOrder, setReceiptOrder] = useState(null);
  const [toast, setToast] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const session = getCurrentSession();

    if (!session) {
      navigate('/login', { replace: true });
      return undefined;
    }

    if (session.role !== 'kasir') {
      navigate(getDashboardPath(session.role) || '/login', {
        replace: true,
      });
      return undefined;
    }

    appReady
      .then(() => {
        if (cancelled) return;

        setMenu(getMenu());
        setOrders(getOrders());
        const loadedTables = getTables();
        setTables(loadedTables);
        const firstAvailable = loadedTables.find(
          (table) => table.status === 'Kosong'
        );
        setTableId(firstAvailable ? String(firstAvailable.id) : '');
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;

        setError(err.message || 'Gagal memuat data Kasir.');
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const filteredMenu = menu.filter((item) => {
    const search = keyword.trim().toLowerCase();
    const name = String(item.nama || '').toLowerCase();
    const id = String(item.id || '').toLowerCase();

    const matchesCategory =
      activeCategory === 'Semua' ||
      item.kategori === activeCategory;

    const matchesSearch =
      name.includes(search) || id.includes(search);

    return matchesCategory && matchesSearch;
  });

  const totalQty = cart.reduce(
    (sum, item) => sum + item.qty,
    0
  );

  const totalPrice = cart.reduce(
    (sum, item) => sum + item.qty * item.harga,
    0
  );

  function showToast(message) {
    setToast(message);
    window.setTimeout(() => setToast(''), 2600);
  }

  function addToCart(entry) {
    const menuItem = menu.find(
      (item) => item.id === entry.itemId
    );

    if (
      !menuItem ||
      menuItem.stok == null ||
      menuItem.stok === '' ||
      !Number.isFinite(Number(menuItem.stok))
    ) {
      showToast(`Stok ${entry.nama} belum diverifikasi oleh Owner!`);
      return false;
    }

    const currentUsedStock = cart
      .filter((item) => item.itemId === entry.itemId)
      .reduce(
        (sum, item) => sum + item.qty * item.pengurangStok,
        0
      );

    if (
      currentUsedStock + entry.pengurangStok >
      Number(menuItem.stok)
    ) {
      showToast(`Stok ${entry.nama} tidak mencukupi!`);
      return false;
    }

    const existingIndex = cart.findIndex(
      (item) =>
        item.itemId === entry.itemId &&
        item.varian === entry.varian &&
        item.catatan === entry.catatan &&
        item.harga === entry.harga &&
        item.pengurangStok === entry.pengurangStok
    );

    if (existingIndex >= 0) {
      setCart((current) =>
        current.map((item, index) =>
          index === existingIndex
            ? { ...item, qty: item.qty + 1 }
            : item
        )
      );
    } else {
      setCart((current) => [
        ...current,
        { ...entry, qty: 1 },
      ]);
    }

    showToast(`+ ${entry.nama} (${entry.varian})`);
    return true;
  }

  function handleSelectMenu(item) {
    const stockUnknown =
      item.stok == null ||
      item.stok === '' ||
      !Number.isFinite(Number(item.stok));

    if (item.status !== 'Aktif' || stockUnknown || Number(item.stok) <= 0) {
      showToast(
        stockUnknown
          ? `Stok ${item.nama} belum diverifikasi!`
          : `${item.nama} tidak tersedia.`
      );
      return;
    }

    const hasVariants =
      item.bisaMasak ||
      (item.kategori === 'Rokok' && Number(item.hargaEceran) > 0);

    if (hasVariants) {
      setSelectedItem(item);
      return;
    }

    addToCart({
      itemId: item.id,
      nama: item.nama,
      kategori: item.kategori,
      varian: item.satuan,
      harga: Number(item.hargaMentah || 0),
      perluMasak: false,
      pengurangStok: 1,
      catatan: '',
    });
  }

  function handleVariantConfirm(entry) {
    if (addToCart(entry)) {
      setSelectedItem(null);
    }
  }

  function changeCartQty(index, delta) {
    const itemInCart = cart[index];
    if (!itemInCart) return;

    if (delta > 0) {
      const menuItem = menu.find(
        (item) => item.id === itemInCart.itemId
      );

      if (
        !menuItem ||
        menuItem.stok == null ||
        !Number.isFinite(Number(menuItem.stok))
      ) {
        showToast(`Stok ${itemInCart.nama} belum diverifikasi!`);
        return;
      }

      const currentUsedStock = cart
        .filter((item) => item.itemId === itemInCart.itemId)
        .reduce(
          (sum, item) => sum + item.qty * item.pengurangStok,
          0
        );

      if (
        currentUsedStock + itemInCart.pengurangStok >
        Number(menuItem.stok)
      ) {
        showToast(`Stok ${itemInCart.nama} maksimal tercapai!`);
        return;
      }
    }

    setCart((current) =>
      current
        .map((item, currentIndex) =>
          currentIndex === index
            ? { ...item, qty: item.qty + delta }
            : item
        )
        .filter((item) => item.qty > 0)
    );
  }

  function clearCart() {
    setCart([]);
    setCashReceived('');
    setQrisConfirmed(false);
  }

  function handleCheckout() {
    if (cart.length === 0) return;

    const currentTotal = totalPrice;
    const received = paymentMethod === 'Tunai'
      ? Number(cashReceived || 0)
      : currentTotal;

    if (paymentMethod === 'QRIS' && !qrisConfirmed) {
      showToast(
        'Pastikan pembayaran QRIS diterima dan centang konfirmasi terlebih dahulu.'
      );
      return;
    }

    if (
      paymentMethod === 'Tunai' &&
      (!Number.isFinite(received) || received < currentTotal)
    ) {
      showToast('Nominal uang tunai kurang dari total tagihan!');
      return;
    }

    const latestTables = getTables();
    const selectedTableId = serviceType === 'Dine-in'
      ? Number(tableId)
      : null;

    let tableObject = null;

    if (serviceType === 'Dine-in') {
      tableObject = latestTables.find(
        (table) => table.id === selectedTableId
      );

      if (!tableObject || tableObject.status !== 'Kosong') {
        setTables(latestTables);
        const available = latestTables.find(
          (table) => table.status === 'Kosong'
        );
        setTableId(available ? String(available.id) : '');
        showToast(
          'Pilih meja yang masih kosong, atau ganti ke bawa pulang.'
        );
        return;
      }
    }

    // Validasi seluruh kebutuhan stok sebelum pemotongan.
    const latestMenu = getMenu();
    const requirements = new Map();

    cart.forEach((item) => {
      const current = requirements.get(item.itemId) || {
        qty: 0,
        nama: item.nama,
      };
      current.qty += item.qty * item.pengurangStok;
      requirements.set(item.itemId, current);
    });

    for (const [itemId, requirement] of requirements.entries()) {
      const target = latestMenu.find((item) => item.id === itemId);

      if (
        !target ||
        target.stok == null ||
        target.stok === '' ||
        !Number.isFinite(Number(target.stok)) ||
        Number(target.stok) < requirement.qty
      ) {
        showToast(
          `Stok ${requirement.nama} belum tersedia atau tidak mencukupi!`
        );
        setMenu(latestMenu);
        return;
      }
    }

    try {
      // Potong stok setelah semua item lolos validasi.
      cart.forEach((cartItem) => {
        const target = latestMenu.find(
          (item) => item.id === cartItem.itemId
        );
        target.stok = Math.max(
          0,
          Number(
            (
              Number(target.stok) -
              cartItem.qty * cartItem.pengurangStok
            ).toFixed(4)
          )
        );
      });

      const now = new Date();
      const orderId = generateOrderId();
      const hasKitchenItem = cart.some((item) => item.perluMasak);

      const newOrder = {
        id: orderId,
        waktu: now.toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        tanggal: now.toLocaleDateString('id-ID'),
        layanan: serviceType,
        meja: tableObject ? tableObject.nama : 'Takeaway',
        mejaId: selectedTableId,
        items: cart.map((item) => ({ ...item })),
        total: currentTotal,
        metodeBayar: paymentMethod,
        bayar: received,
        kembalian: received - currentTotal,
        statusDapur: hasKitchenItem ? 'Menunggu' : 'Selesai',
        kasir: getCurrentSession()?.nama || 'Kasir',
      };

      saveMenu(latestMenu);

      const updatedOrders = [newOrder, ...getOrders()];
      saveOrders(updatedOrders);

      const updatedTables = latestTables.map((table) =>
        tableObject && table.id === selectedTableId
          ? { ...table, status: 'Terisi', orderId }
          : table
      );

      if (tableObject) saveTables(updatedTables);

      setMenu(latestMenu);
      setOrders(updatedOrders);
      setTables(updatedTables);

      const nextAvailable = updatedTables.find(
        (table) => table.status === 'Kosong'
      );
      setTableId(nextAvailable ? String(nextAvailable.id) : '');

      setCart([]);
      setCashReceived('');
      setQrisConfirmed(false);
      setReceiptOrder(newOrder);

      showToast(
        hasKitchenItem
          ? `Transaksi ${orderId} sukses & dikirim ke Dapur!`
          : `Transaksi ${orderId} sukses!`
      );
    } catch (checkoutError) {
      showToast(checkoutError.message || 'Gagal menyimpan transaksi.');
      setMenu(getMenu());
      setOrders(getOrders());
      setTables(getTables());
    }
  }

  function freeTable(id) {
    const latestTables = getTables();
    const target = latestTables.find(
      (table) => Number(table.id) === Number(id)
    );

    if (!target || target.status !== 'Terisi') {
      showToast('Meja tidak ditemukan atau sudah kosong.');
      return;
    }

    const updatedTables = latestTables.map((table) =>
      Number(table.id) === Number(id)
        ? { ...table, status: 'Kosong', orderId: null }
        : table
    );

    saveTables(updatedTables);
    setTables(updatedTables);

    setTableId((current) => {
      const currentAvailable = updatedTables.find(
        (table) =>
          String(table.id) === String(current) &&
          table.status === 'Kosong'
      );

      if (currentAvailable) return current;

      const nextAvailable = updatedTables.find(
        (table) => table.status === 'Kosong'
      );

      return nextAvailable ? String(nextAvailable.id) : '';
    });

    showToast(`${target.nama} sekarang kosong.`);
  }

  function handleLogout() {
    logoutUser();
    navigate('/login', { replace: true });
  }

  function switchTab(tabId) {
    setActiveTab(tabId);

    if (tabId === 'tables') {
      setTables(getTables());
    }

    if (tabId === 'history') {
      setOrders(getOrders());
    }
  }

  if (loading) {
    return (
      <main className="page-container">
        Memuat Dashboard Kasir...
      </main>
    );
  }

  if (error) {
    return (
      <main className="page-container" role="alert">
        {error}
      </main>
    );
  }

  return (
    <>
      <ResponsiveSidebar
        brand={
          <div className="topbar-brand">
            <img
              src="/images/branding/logo-putih.png"
              alt="Logo WARMINDO Tri Sekawan"
              className="topbar-brand-logo"
            />
            <div>
              <h1>WARMINDO Tri Sekawan</h1>
              <span className="subtitle">
                Sistem Kasir & Antrean Foodcourt
              </span>
            </div>
          </div>
        }
        navigation={
          <nav className="kasir-nav-tabs" aria-label="Menu Kasir">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => switchTab(tab.id)}
                aria-current={activeTab === tab.id ? 'page' : undefined}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        }
        actions={
          <div className="topbar-right">
            <button
              type="button"
              className="btn btn-logout"
              onClick={handleLogout}
            >
              Keluar
            </button>
          </div>
        }
      />

      {/* TAB 1: TRANSAKSI POS */}
      {activeTab === 'pos' && (
        <section id="posTab" className="tab-section active">
          <div className="pos-container">
            <div className="catalog-panel">
              <div className="catalog-toolbar">
                <div className="category-pills">
                  {CATEGORIES.map((category) => (
                    <button
                      key={category}
                      type="button"
                      className={`cat-pill ${
                        activeCategory === category ? 'active' : ''
                      }`}
                      onClick={() => setActiveCategory(category)}
                    >
                      {category}
                    </button>
                  ))}
                </div>

                <input
                  type="search"
                  className="form-control search-box"
                  placeholder="Cari nama barang atau kode..."
                  value={keyword}
                  onChange={(event) => setKeyword(event.target.value)}
                  aria-label="Cari produk"
                />
              </div>

              <p style={{ marginBottom: '0.85rem', color: 'var(--text-muted)' }}>
                Menampilkan {filteredMenu.length} dari {menu.length} produk
              </p>

              <div className="menu-grid">
                {filteredMenu.length === 0 ? (
                  <p
                    style={{
                      gridColumn: '1 / -1',
                      textAlign: 'center',
                      color: 'var(--text-muted)',
                      padding: '2rem',
                    }}
                  >
                    Barang tidak ditemukan.
                  </p>
                ) : (
                  filteredMenu.map((item) => {
                    const stockUnknown =
                      item.stok == null ||
                      item.stok === '' ||
                      !Number.isFinite(Number(item.stok));

                    const stockValue = stockUnknown
                      ? null
                      : Number(item.stok);

                    const unavailable =
                      item.status !== 'Aktif' ||
                      stockUnknown ||
                      stockValue <= 0;

                    const stockDisplay = stockUnknown
                      ? 'Belum diverifikasi'
                      : item.kategori === 'Rokok'
                        ? `${Number(
                            (
                              stockValue *
                              Math.max(1, Number(item.isi) || 1)
                            ).toFixed(4)
                          ).toLocaleString('id-ID', {
                            maximumFractionDigits: 4,
                          })} batang`
                        : `${stockValue.toLocaleString('id-ID', {
                            maximumFractionDigits: 1,
                          })} ${item.satuan || 'unit'}`;

                    const badgeClass =
                      item.status !== 'Aktif'
                        ? 'badge-danger'
                        : stockUnknown
                          ? 'badge-warning'
                          : stockValue <= 0
                            ? 'badge-danger'
                            : stockValue <= Number(item.stokMin || 0)
                              ? 'badge-warning'
                              : 'badge-success';

                    const badgeText =
                      item.status !== 'Aktif'
                        ? item.status
                        : stockUnknown
                          ? 'Stok belum diverifikasi'
                          : stockValue <= 0
                            ? 'Habis'
                            : `Stok: ${stockDisplay}`;

                    let subLabel = '';

                    if (item.kategori === 'Mie Instan') {
                      subLabel = `Masak: ${formatRupiah(item.hargaMasak)}`;

                      if (Number(item.hargaTelur) > 0) {
                        subLabel += ` | +Telur: ${formatRupiah(item.hargaTelur)}`;
                      }
                    } else if (
                      item.kategori === 'Minuman & Kopi' &&
                      item.bisaMasak
                    ) {
                      subLabel = `Seduh: ${formatRupiah(item.hargaMasak)}`;
                    } else if (
                      item.kategori === 'Rokok' &&
                      Number(item.hargaEceran) > 0
                    ) {
                      subLabel = `Eceran: ${formatRupiah(item.hargaEceran)}/btg`;
                    }

                    return (
                      <div
                        key={item.id}
                        className={`menu-card ${
                          unavailable ? 'disabled' : ''
                        }`}
                        role="button"
                        tabIndex={unavailable ? -1 : 0}
                        aria-disabled={unavailable}
                        onClick={() => handleSelectMenu(item)}
                        onKeyDown={(event) => {
                          if (
                            !unavailable &&
                            (event.key === 'Enter' || event.key === ' ')
                          ) {
                            event.preventDefault();
                            handleSelectMenu(item);
                          }
                        }}
                        style={{
                          cursor: unavailable ? 'not-allowed' : 'pointer',
                        }}
                      >
                        <div className="menu-image">
                          <img
                            src={getMenuImageUrl(item)}
                            alt={`Foto ${item.nama}`}
                            loading="lazy"
                            onError={(event) => {
                              event.currentTarget.onerror = null;
                              event.currentTarget.src =
                                `/${getMenuFallbackImagePath(item)}`;
                            }}
                          />
                        </div>

                        <div className="menu-card-content">
                          <span className="menu-cat-tag">
                            {item.kategori}
                          </span>

                          <div className="menu-title">
                            {item.nama}
                          </div>

                          <div className="menu-price-info">
                            {formatRupiah(item.hargaMentah)}
                            <small
                              style={{
                                fontWeight: 400,
                                color: 'var(--text-muted)',
                              }}
                            >
                              {' '}
                              ({item.kategori === 'Mie Instan' ||
                              item.kategori === 'Minuman & Kopi'
                                ? 'Mentah'
                                : item.satuan})
                            </small>
                          </div>

                          {subLabel && (
                            <div className="menu-sub-price">
                              {subLabel}
                            </div>
                          )}
                        </div>

                        <div className="menu-footer">
                          <span className={`badge ${badgeClass}`}>
                            {badgeText}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <aside className="cart-panel">
              <div className="cart-header">
                <h3>Pesanan Aktif</h3>
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ padding: '0.25rem 0.6rem', fontSize: '0.78rem' }}
                  onClick={clearCart}
                  disabled={cart.length === 0}
                >
                  Kosongkan
                </button>
              </div>

              <div className="cart-items">
                {cart.length === 0 ? (
                  <div className="cart-empty">
                    Belum ada item dipilih.
                    <br />
                    Klik produk di sebelah kiri untuk menambahkan.
                  </div>
                ) : (
                  cart.map((item, index) => (
                    <div className="cart-item" key={`${item.itemId}-${index}`}>
                      <div className="cart-item-info">
                        <strong>{item.nama}</strong>
                        <span className="cart-item-variant">
                          {item.varian}
                        </span>

                        {item.catatan && (
                          <div className="cart-item-note">
                            Catatan: "{item.catatan}"
                          </div>
                        )}

                        <div
                          style={{
                            fontSize: '0.82rem',
                            color: 'var(--primary)',
                            fontWeight: 700,
                            marginTop: '0.25rem',
                          }}
                        >
                          {formatRupiah(item.harga * item.qty)}
                        </div>
                      </div>

                      <div className="cart-qty-ctrl">
                        <button
                          type="button"
                          className="qty-btn"
                          onClick={() => changeCartQty(index, -1)}
                          aria-label={`Kurangi ${item.nama}`}
                        >
                          -
                        </button>

                        <span
                          style={{
                            fontWeight: 700,
                            minWidth: '20px',
                            textAlign: 'center',
                          }}
                        >
                          {item.qty}
                        </span>

                        <button
                          type="button"
                          className="qty-btn"
                          onClick={() => changeCartQty(index, 1)}
                          aria-label={`Tambah ${item.nama}`}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="cart-summary">
                <div className="summary-row">
                  <span>Total Item</span>
                  <strong>{totalQty} item</strong>
                </div>

                <div className="summary-row total">
                  <span>Total Tagihan</span>
                  <strong>{formatRupiah(totalPrice)}</strong>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="serviceType">Jenis Layanan & Meja</label>
                <select
                  id="serviceType"
                  className="form-control"
                  value={serviceType}
                  onChange={(event) => setServiceType(event.target.value)}
                >
                  <option value="Dine-in">Dine-in (Makan di Foodcourt)</option>
                  <option value="Takeaway">Takeaway / Bawa Pulang</option>
                </select>
              </div>

              {serviceType === 'Dine-in' && (
                <div className="form-group">
                  <label htmlFor="tableSelect">Pilih Nomor Meja</label>
                  <select
                    id="tableSelect"
                    className="form-control"
                    value={tableId}
                    onChange={(event) => setTableId(event.target.value)}
                  >
                    <option value="">Pilih meja tersedia</option>
                    {tables.map((table) => (
                      <option
                        key={table.id}
                        value={String(table.id)}
                        disabled={table.status !== 'Kosong'}
                      >
                        {table.nama} — {table.status === 'Kosong'
                          ? 'Tersedia'
                          : `Terisi (${table.orderId})`}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="form-group">
                <label htmlFor="paymentMethod">Metode Pembayaran</label>
                <select
                  id="paymentMethod"
                  className="form-control"
                  value={paymentMethod}
                  onChange={(event) => {
                    setPaymentMethod(event.target.value);
                    setQrisConfirmed(false);
                  }}
                >
                  <option value="Tunai">Tunai (Cash)</option>
                  <option value="QRIS">QRIS</option>
                </select>
              </div>

              {paymentMethod === 'QRIS' && (
                <div className="qris-payment-info show">
                  <p>
                    Minta pelanggan memindai QRIS dan pastikan pembayaran
                    berhasil sebelum menyelesaikan transaksi.
                  </p>
                  <img
                    src="/images/branding/qris-warkop.jpeg"
                    alt="Kode QRIS pembayaran WARMINDO Tri Sekawan"
                  />
                  <div className="qris-payment-total">
                    Total pembayaran: <strong>{formatRupiah(totalPrice)}</strong>
                  </div>

                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '0.5rem',
                      textAlign: 'left',
                      marginTop: '0.85rem',
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={qrisConfirmed}
                      onChange={(event) =>
                        setQrisConfirmed(event.target.checked)
                      }
                    />
                    <span>
                      Saya sudah memastikan pembayaran QRIS berhasil
                      diterima.
                    </span>
                  </label> 
                </div>
              )}

              {paymentMethod === 'Tunai' && (
                <div className="form-group">
                  <label htmlFor="cashReceived">Uang Diterima (Rp)</label>
                  <input
                    id="cashReceived"
                    type="number"
                    min="0"
                    step="1"
                    className="form-control"
                    placeholder="Contoh: 20000"
                    value={cashReceived}
                    onChange={(event) => setCashReceived(event.target.value)}
                  />
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginTop: '0.4rem',
                      fontSize: '0.85rem',
                    }}
                  >
                    <span>Kembalian:</span>
                    <strong
                      style={{
                        color:
                          Number(cashReceived || 0) === 0
                            ? 'var(--text-muted)'
                            : Number(cashReceived || 0) < totalPrice
                              ? 'var(--danger)'
                              : 'var(--success)',
                      }}
                    >
                      {Number(cashReceived || 0) === 0
                        ? formatRupiah(0)
                        : Number(cashReceived || 0) < totalPrice
                          ? `Kurang ${formatRupiah(
                              totalPrice - Number(cashReceived || 0)
                            )}`
                          : formatRupiah(
                              Number(cashReceived || 0) - totalPrice
                            )}
                    </strong>
                  </div>
                </div>
              )}

              <button
                id="checkoutBtn"
                type="button"
                className="btn btn-primary"
                style={{ width: '100%', padding: '0.75rem' }}
                onClick={handleCheckout}
                disabled={cart.length === 0}
              >
                Bayar & Kirim Pesanan
              </button>
            </aside>
          </div>
        </section>
      )}

      {/* TAB 2: DENAH MEJA */}
      {activeTab === 'tables' && (
        <section id="tablesTab" className="tab-section active">
          <main className="page-container">
            <h2>Status Meja Foodcourt WARMINDO Tri Sekawan</h2>

            <p
              style={{
                color: 'var(--text-muted)',
                fontSize: '0.9rem',
              }}
            >
              Kosongkan meja setelah pelanggan selesai makan/minum.
            </p>

            <div className="tables-grid">
              {tables.map((table) => {
                const occupied = table.status === 'Terisi';

                return (
                  <div
                    className={`table-card ${
                      occupied ? 'occupied' : 'empty'
                    }`}
                    key={table.id}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '0.5rem',
                      }}
                    >
                      <strong style={{ fontSize: '1.05rem' }}>
                        {table.nama}
                      </strong>

                      <span
                        className={`badge ${
                          occupied ? 'badge-warning' : 'badge-success'
                        }`}
                      >
                        {table.status}
                      </span>
                    </div>

                    <p
                      style={{
                        fontSize: '0.84rem',
                        color: 'var(--text-muted)',
                        marginBottom: '0.5rem',
                      }}
                    >
                      {occupied
                        ? `Pesanan aktif: ${table.orderId}`
                        : 'Siap ditempati pelanggan'}
                    </p>

                    {occupied && (
                      <button
                        type="button"
                        className="btn btn-outline"
                        style={{
                          width: '100%',
                          fontSize: '0.82rem',
                        }}
                        onClick={() => freeTable(table.id)}
                      >
                        Tandai Kosong
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </main>
        </section>
      )}

      {/* TAB 3: RIWAYAT TRANSAKSI */}
      {activeTab === 'history' && (
        <section id="historyTab" className="tab-section active">
          <main className="page-container">
            <h2>Riwayat Transaksi</h2>

            <p
              style={{
                color: 'var(--text-muted)',
                fontSize: '0.9rem',
              }}
            >
              Pantau transaksi, status pesanan Dapur, dan struk pelanggan.
            </p>

            <div className="data-table-wrap">
              <table className="pos-table">
                <thead>
                  <tr>
                    <th>No. Order</th>
                    <th>Waktu</th>
                    <th>Layanan</th>
                    <th>Detail Item</th>
                    <th>Total</th>
                    <th>Status Dapur</th>
                    <th>Aksi</th>
                  </tr>
                </thead>

                <tbody>
                  {orders.length === 0 ? (
                    <tr>
                      <td
                        colSpan="7"
                        style={{
                          textAlign: 'center',
                          color: 'var(--text-muted)',
                          padding: '1.5rem',
                        }}
                      >
                        Belum ada transaksi hari ini.
                      </td>
                    </tr>
                  ) : (
                    orders.map((order) => {
                      const badgeClass =
                        order.statusDapur === 'Menunggu'
                          ? 'badge-warning'
                          : order.statusDapur === 'Dimasak'
                            ? 'badge-info'
                            : 'badge-success';

                      const details = (order.items || [])
                        .map(
                          (item) =>
                            `${item.qty}x ${item.nama} (${item.varian})`
                        )
                        .join(', ');

                      return (
                        <tr key={order.id}>
                          <td>
                            <strong>{order.id}</strong>
                          </td>

                          <td>
                            {order.tanggal} {order.waktu}
                          </td>

                          <td>{order.meja}</td>

                          <td>{details}</td>

                          <td>
                            <strong>
                              {formatRupiah(order.total)}
                            </strong>
                          </td>

                          <td>
                            <span className={`badge ${badgeClass}`}>
                              {order.statusDapur}
                            </span>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="btn btn-outline"
                              style={{
                                padding: '0.3rem 0.65rem',
                                fontSize: '0.8rem',
                              }}
                              onClick={() => setReceiptOrder(order)}
                            >
                              Struk
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </main>
        </section>
      )}

      {selectedItem && (
        <VariantModal
          key={selectedItem.id}
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
          onConfirm={handleVariantConfirm}
        />
      )}

      {receiptOrder && (
        <ReceiptModal
          order={receiptOrder}
          onClose={() => setReceiptOrder(null)}
        />
      )}

      <div
        className={`toast ${toast ? 'show' : ''}`}
        role="status"
        aria-live="polite"
      >
        {toast}
      </div>
    </>
  );
}
