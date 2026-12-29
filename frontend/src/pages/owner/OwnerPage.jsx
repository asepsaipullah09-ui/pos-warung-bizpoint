import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import ResponsiveSidebar from '../../components/layout/ResponsiveSidebar';

import {
  appReady,
  getMenu,
  saveMenu,
  getOrders,
  resetAllData,
  getMenuImageUrl,
  getMenuFallbackImagePath,
  formatRupiah,
} from '../../services/storageService';

import {
  getCurrentSession,
  getDashboardPath,
  logoutUser,
} from '../../services/authService';

import MenuFormModal from '../../features/inventory/MenuFormModal';
import RestockModal from '../../features/inventory/RestockModal';

import '../../styles/legacy/global.css';
import '../../styles/legacy/kasir.css';
import '../../styles/legacy/owner.css';

const CATEGORIES = [
  'Semua',
  'Mie Instan',
  'Minuman & Kopi',
  'Rokok',
  'Kelontongan',
  'Obat',
];

function formatStock(item) {
  if (item.stok == null || item.stok === '') {
    return 'Belum diverifikasi';
  }

  const stock = Number(item.stok);

  if (!Number.isFinite(stock)) return 'Belum diverifikasi';

  const value = item.kategori === 'Rokok'
    ? stock * Math.max(1, Number(item.isi) || 1)
    : stock;

  const formatted = Number(value.toFixed(4)).toLocaleString('id-ID');

  return item.kategori === 'Rokok'
    ? `${formatted} batang`
    : `${formatted} ${item.satuan || 'unit'}`;
}

function formatMinimum(item) {
  const minimum = Number(item.stokMin || 0).toLocaleString('id-ID');

  return item.kategori === 'Rokok'
    ? `${minimum} bungkus`
    : `${minimum} ${item.satuan || 'unit'}`;
}

export default function OwnerPage() {
  const navigate = useNavigate();

  const [menu, setMenu] = useState([]);
  const [orders, setOrders] = useState([]);
  const [category, setCategory] = useState('Semua');
  const [keyword, setKeyword] = useState('');
  const [activeTab, setActiveTab] = useState('inventory');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [restockingItem, setRestockingItem] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const session = getCurrentSession();

    if (!session) {
      navigate('/login', { replace: true });
      return undefined;
    }

    if (session.role !== 'owner') {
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
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || 'Gagal memuat data aplikasi.');
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const statistics = useMemo(() => {
    let omzet = 0;
    let modal = 0;

    orders.forEach((order) => {
      omzet += Number(order.total || 0);

      (order.items || []).forEach((item) => {
        const product = menu.find((entry) => entry.id === item.itemId);
        const unitModal = product
          ? Number(product.modal || 0) * Number(item.pengurangStok || 0)
          : 0;

        modal += unitModal * Number(item.qty || 0);
      });
    });

    const unverified = menu.filter(
      (item) =>
        item.status === 'Aktif' &&
        (item.stok == null ||
          item.stok === '' ||
          !Number.isFinite(Number(item.stok)))
    );

    const lowStock = menu.filter(
      (item) =>
        item.status === 'Aktif' &&
        item.stok != null &&
        Number.isFinite(Number(item.stok)) &&
        Number(item.stok) <= Number(item.stokMin)
    );

    const inactive = menu.filter((item) => item.status !== 'Aktif');

    return {
      omzet,
      profit: Math.max(0, omzet - modal),
      orderCount: orders.length,
      alertCount: unverified.length + lowStock.length + inactive.length,
      attention: [
        ...unverified.map((item) => ({
          id: item.id,
          text: `${item.nama} (Stok belum diverifikasi)`,
        })),
        ...lowStock.map((item) => ({
          id: item.id,
          text: `${item.nama} (Sisa: ${formatStock(item)} / Min: ${formatMinimum(item)})`,
        })),
      ],
    };
  }, [menu, orders]);

  const filteredMenu = useMemo(() => {
    const search = keyword.trim().toLowerCase();

    return menu.filter((item) => {
      const matchesCategory =
        category === 'Semua' || item.kategori === category;

      const matchesSearch =
        item.nama.toLowerCase().includes(search) ||
        item.id.toLowerCase().includes(search);

      return matchesCategory && matchesSearch;
    });
  }, [menu, category, keyword]);

  function handleLogout() {
    logoutUser();
    navigate('/login', { replace: true });
  }

  function openAddForm() {
    setEditingItem(null);
    setFormOpen(true);
  }

  function openEditForm(item) {
    setEditingItem(item);
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditingItem(null);
  }

  function openRestockForm(item) {
    if (
      item.stok == null ||
      item.stok === '' ||
      !Number.isFinite(Number(item.stok))
    ) {
      window.alert(
        'Stok barang belum diverifikasi. Silakan edit barang dan masukkan stok fisik aktual terlebih dahulu.'
      );
      return;
    }

    setRestockingItem(item);
  }

  function closeRestockForm() {
    setRestockingItem(null);
  }

  function handleRestock(amount) {
    try {
      if (!restockingItem) return;

      const currentItem = menu.find(
        (entry) => entry.id === restockingItem.id
      );

      if (
        !currentItem ||
        currentItem.stok == null ||
        !Number.isFinite(Number(currentItem.stok))
      ) {
        window.alert('Data stok barang tidak valid.');
        closeRestockForm();
        return;
      }

      const updatedMenu = menu.map((entry) => {
        if (entry.id !== restockingItem.id) return entry;

        return {
          ...entry,
          stok: Number(
            (Number(entry.stok) + amount).toFixed(6)
          ),
          status: 'Aktif',
        };
      });

      saveMenu(updatedMenu);
      setMenu(updatedMenu);
      closeRestockForm();

      window.alert('Stok barang berhasil ditambahkan.');
    } catch (saveError) {
      window.alert(
        saveError.message || 'Gagal menyimpan penambahan stok.'
      );
    }
  }

  function handleExportCsv() {
    if (orders.length === 0) {
      window.alert('Belum ada transaksi yang dapat diekspor.');
      return;
    }

    const headers = [
      'No. Order',
      'Tanggal',
      'Waktu',
      'Layanan / Meja',
      'Item Terjual',
      'Metode Pembayaran',
      'Total (IDR)',
      'Status Dapur',
    ];

    function csvCell(value) {
      let text = String(value ?? '');

      // Mencegah isi CSV ditafsirkan sebagai formula spreadsheet.
      if (/^[\\s]*[=+@\\-]/.test(text)) {
        text = "'" + text;
      }

      return `"${text.replace(/"/g, '""')}"`;
    }

    const rows = orders.map((order) => [
      order.id,
      order.tanggal,
      order.waktu,
      order.meja,
      (order.items || [])
        .map((item) =>
          `${item.qty}x ${item.nama} (${item.varian || '-'})`
        )
        .join(', '),
      order.metodeBayar,
      Number(order.total || 0),
      order.statusDapur,
    ]);

    const csvContent = [
      headers,
      ...rows,
    ]
      .map((row) => row.map(csvCell).join(','))
      .join('\\r\\n');

    const blob = new Blob(
      ['\\uFEFF' + csvContent],
      { type: 'text/csv;charset=utf-8;' }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const today = new Date().toISOString().slice(0, 10);

    link.href = url;
    link.download = `Laporan_WARMINDO_Tri_Sekawan_${today}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  }

  function handleResetData() {
    const confirmed = window.confirm(
      'PERINGATAN: Reset Data Awal akan menghapus seluruh transaksi, perubahan stok, data produk, bahan baku, dan status meja saat ini.\\n\\nSemua data akan dikembalikan ke kondisi awal. Tindakan ini tidak dapat dibatalkan.\\n\\nApakah kamu yakin ingin melanjutkan?'
    );

    if (!confirmed) return;

    const confirmationText = window.prompt(
      'Ketik RESET untuk mengonfirmasi pengembalian seluruh data ke kondisi awal:'
    );

    if (confirmationText !== 'RESET') {
      window.alert('Reset dibatalkan. Tidak ada data yang diubah.');
      return;
    }

    try {
      resetAllData();

      setMenu(getMenu());
      setOrders(getOrders());

      setCategory('Semua');
      setKeyword('');
      setActiveTab('inventory');

      window.alert(
        'Data aplikasi berhasil dikembalikan ke kondisi awal.'
      );
    } catch (resetError) {
      window.alert(
        resetError.message || 'Gagal mengembalikan data awal.'
      );
    }
  }

  function handleDeleteMenu(item) {
    const usedInTransaction = orders.some((order) =>
      (order.items || []).some(
        (orderItem) => orderItem.itemId === item.id
      )
    );

    if (usedInTransaction) {
      window.alert(
        `Barang "${item.nama}" sudah tercatat dalam transaksi. Barang tidak dapat dihapus agar riwayat penjualan tetap terjaga. Ubah statusnya menjadi Tidak Dijual jika diperlukan.`
      );
      return;
    }

    const confirmed = window.confirm(
      `Apakah kamu yakin ingin menghapus barang "${item.nama}" (${item.id})?\\n\\nData barang yang dihapus tidak dapat dikembalikan.`
    );

    if (!confirmed) return;

    try {
      const updatedMenu = menu.filter(
        (entry) => entry.id !== item.id
      );

      saveMenu(updatedMenu);
      setMenu(updatedMenu);

      window.alert('Barang berhasil dihapus.');
    } catch (deleteError) {
      window.alert(
        deleteError.message || 'Gagal menghapus barang.'
      );
    }
  }

  function handleSaveMenu(payload) {
    try {
      let updatedMenu;

      if (editingItem) {
        const itemExists = menu.some(
          (entry) => entry.id === editingItem.id
        );

        if (!itemExists) {
          window.alert('Barang yang akan diedit tidak ditemukan.');
          closeForm();
          return;
        }

        updatedMenu = menu.map((entry) =>
          entry.id === editingItem.id
            ? { ...entry, ...payload, id: editingItem.id }
            : entry
        );
      } else {
        const prefixByCategory = {
          'Mie Instan': 'MMK',
          'Minuman & Kopi': 'MMK',
          Rokok: 'RKK',
          Kelontongan: 'KLT',
          Obat: 'OBT',
        };

        const prefix = prefixByCategory[payload.kategori] || 'BRG';
        let sequence = menu.length + 1;
        let id = `${prefix}${String(sequence).padStart(3, '0')}`;

        while (menu.some((entry) => entry.id === id)) {
          sequence += 1;
          id = `${prefix}${String(sequence).padStart(3, '0')}`;
        }

        updatedMenu = [...menu, { ...payload, id }];
      }

      saveMenu(updatedMenu);
      setMenu(updatedMenu);
      closeForm();

      window.alert(
        editingItem
          ? 'Data barang berhasil diperbarui.'
          : 'Barang baru berhasil ditambahkan.'
      );
    } catch (saveError) {
      window.alert(
        saveError.message || 'Gagal menyimpan data barang.'
      );
    }
  }

  if (loading) {
    return <main className="owner-container">Memuat Dashboard Owner...</main>;
  }

  if (error) {
    return <main className="owner-container" role="alert">{error}</main>;
  }

  return (
    <>
      <ResponsiveSidebar
        brand={
          <div className="topbar-brand">
            <img
              src="/images/branding/logo-hijau.png"
              alt="Logo WARMINDO"
              className="topbar-brand-logo"
            />
            <div>
              <h1>WARMINDO Tri Sekawan</h1>
              <span className="subtitle">
                Manajemen Stok, Harga & Laporan Keuangan
              </span>
            </div>
          </div>
        }
        navigation={
          <nav className="kasir-nav-tabs" aria-label="Menu Owner">
            <button
              type="button"
              className={`tab-btn ${activeTab === 'inventory' ? 'active' : ''}`}
              onClick={() => setActiveTab('inventory')}
            >
              Kelola Menu & Stok
            </button>
            <button
              type="button"
              className={`tab-btn ${activeTab === 'report' ? 'active' : ''}`}
              onClick={() => setActiveTab('report')}
            >
              Laporan Penjualan
            </button>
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

      <main className="owner-container">
        <section className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-label">Total Omzet</div>
            <div className="kpi-value">{formatRupiah(statistics.omzet)}</div>
            <div className="kpi-sub">Akumulasi seluruh transaksi masuk</div>
          </div>

          <div className="kpi-card profit">
            <div className="kpi-label">Estimasi Laba Bersih</div>
            <div className="kpi-value">{formatRupiah(statistics.profit)}</div>
            <div className="kpi-sub">Omzet dikurangi harga modal barang</div>
          </div>

          <div className="kpi-card orders">
            <div className="kpi-label">Total Transaksi</div>
            <div className="kpi-value">{statistics.orderCount}</div>
            <div className="kpi-sub">Struk tercatat di sistem</div>
          </div>

          <div className="kpi-card alert">
            <div className="kpi-label">Perhatian Inventaris</div>
            <div className="kpi-value">{statistics.alertCount} Item</div>
            <div className="kpi-sub">
              Stok belum diverifikasi, menipis, atau tidak dijual
            </div>
          </div>
        </section>

        {statistics.attention.length > 0 && (
          <section className="alert-banner show">
            <h4>Perhatian Inventaris (Verifikasi Stok / Restok):</h4>
            <div className="alert-tags">
              {statistics.attention.map((item) => (
                <span className="alert-tag" key={item.id}>
                  {item.text}
                </span>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'inventory' && (
          <section className="owner-panel">
            <div className="panel-toolbar">
              <div className="filter-row">
                <select
                  className="form-control"
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  aria-label="Filter kategori"
                >
                  {CATEGORIES.map((item) => (
                    <option value={item} key={item}>{item}</option>
                  ))}
                </select>

                <input
                  className="form-control"
                  type="search"
                  placeholder="Cari kode atau nama barang..."
                  value={keyword}
                  onChange={(event) => setKeyword(event.target.value)}
                />
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  flexWrap: 'wrap',
                }}
              >
                <p>{filteredMenu.length} dari {menu.length} produk</p>
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{
                    color: '#dc2626',
                    borderColor: '#dc2626',
                  }}
                  onClick={handleResetData}
                >
                  Reset Data Awal
                </button>

                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={openAddForm}
                >
                  + Tambah Barang Baru
                </button>
              </div>
            </div>

            <div className="table-scroll">
              <table className="owner-table">
                <thead>
                  <tr>
                    <th>Kode</th>
                    <th>Foto</th>
                    <th>Nama Barang</th>
                    <th>Kategori</th>
                    <th>Stok (Min)</th>
                    <th>Modal</th>
                    <th>Harga Jual</th>
                    <th>Status</th>
                    <th>Aksi</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredMenu.length === 0 ? (
                    <tr>
                      <td colSpan="9" style={{ textAlign: 'center' }}>
                        Data barang tidak ditemukan.
                      </td>
                    </tr>
                  ) : (
                    filteredMenu.map((item) => {
                      const unknown =
                        item.stok == null ||
                        !Number.isFinite(Number(item.stok));

                      const low =
                        item.status === 'Aktif' &&
                        !unknown &&
                        Number(item.stok) <= Number(item.stokMin);

                      const badgeClass = item.status !== 'Aktif'
                        ? 'badge-danger'
                        : unknown || low
                          ? 'badge-warning'
                          : 'badge-success';

                      return (
                        <tr key={item.id}>
                          <td><strong>{item.id}</strong></td>
                          <td>
                            <img
                              className="owner-product-image"
                              src={getMenuImageUrl(item)}
                              alt={`Foto ${item.nama}`}
                              loading="lazy"
                              onError={(event) => {
                                event.currentTarget.onerror = null;
                                event.currentTarget.src =
                                  `/${getMenuFallbackImagePath(item)}`;
                              }}
                            />
                          </td>
                          <td>
                            <strong>{item.nama}</strong>
                            <br />
                            <small>{item.satuan} (Isi {item.isi})</small>
                          </td>
                          <td>{item.kategori}</td>
                          <td>
                            <strong>{formatStock(item)}</strong>
                            <br />
                            <small>Min. {formatMinimum(item)}</small>
                          </td>
                          <td>{formatRupiah(item.modal)}</td>
                          <td>
                            Mentah: <strong>{formatRupiah(item.hargaMentah)}</strong>
                            {item.hargaMasak > 0 && (
                              <p>Masak: {formatRupiah(item.hargaMasak)}</p>
                            )}
                            {item.hargaTelur > 0 && (
                              <p>+Telur: {formatRupiah(item.hargaTelur)}</p>
                            )}
                            {item.hargaEceran > 0 && (
                              <p>Eceran: {formatRupiah(item.hargaEceran)}/btg</p>
                            )}
                          </td>
                          <td>
                            <span className={`badge ${badgeClass}`}>
                              {item.status !== 'Aktif'
                                ? item.status
                                : unknown
                                  ? 'Belum Diverifikasi'
                                  : low
                                    ? 'Menipis'
                                    : 'Aktif'}
                            </span>
                          </td>
                          <td>
                            <div
                              style={{
                                display: 'flex',
                                gap: '6px',
                                flexWrap: 'wrap',
                              }}
                            >
                              <button
                                type="button"
                                className="btn btn-outline"
                                onClick={() => openRestockForm(item)}
                              >
                                + Stok
                              </button>

                              <button
                                type="button"
                                className="btn btn-outline"
                                onClick={() => openEditForm(item)}
                              >
                                Edit
                              </button>

                              <button
                                type="button"
                                className="btn btn-outline"
                                style={{
                                  color: '#dc2626',
                                  borderColor: '#dc2626',
                                }}
                                onClick={() => handleDeleteMenu(item)}
                              >
                                Hapus
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activeTab === 'report' && (
          <section className="owner-panel">
            <div className="panel-toolbar">
              <div>
                <h3>Rekap Transaksi & Keuntungan</h3>
                <p>Rincian omzet, modal, dan profit per transaksi.</p>
              </div>

              <div className="report-export-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleExportCsv}
                >
                  Export CSV
                </button>

                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => window.print()}
                >
                  Cetak / Simpan PDF
                </button>
              </div>
            </div>

            <div className="table-scroll">
              <table className="owner-table">
                <thead>
                  <tr>
                    <th>No. Order</th>
                    <th>Waktu</th>
                    <th>Layanan</th>
                    <th>Item Terjual</th>
                    <th>Metode</th>
                    <th>Omzet</th>
                    <th>Est. Profit</th>
                  </tr>
                </thead>

                <tbody>
                  {orders.length === 0 ? (
                    <tr>
                      <td colSpan="7" style={{ textAlign: 'center' }}>
                        Belum ada transaksi penjualan tercatat.
                      </td>
                    </tr>
                  ) : (
                    orders.map((order) => {
                      const orderModal = (order.items || []).reduce(
                        (total, item) => {
                          const product = menu.find(
                            (entry) => entry.id === item.itemId
                          );

                          return total + (
                            product
                              ? Number(product.modal || 0) *
                                Number(item.pengurangStok || 0) *
                                Number(item.qty || 0)
                              : 0
                          );
                        },
                        0
                      );

                      const profit = Math.max(0, Number(order.total || 0) - orderModal);

                      return (
                        <tr key={order.id}>
                          <td><strong>{order.id}</strong></td>
                          <td>{order.tanggal} {order.waktu}</td>
                          <td>{order.meja}</td>
                          <td>
                            {(order.items || []).map((item) =>
                              `${item.qty}x ${item.nama} (${item.varian})`
                            ).join(', ')}
                          </td>
                          <td>{order.metodeBayar}</td>
                          <td><strong>{formatRupiah(order.total)}</strong></td>
                          <td>{formatRupiah(profit)}</td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>

      {formOpen && (
        <MenuFormModal
          key={editingItem?.id ?? 'new'}
          item={editingItem}
          onClose={closeForm}
          onSave={handleSaveMenu}
        />
      )}

      {restockingItem && (
        <RestockModal
          key={restockingItem.id}
          item={restockingItem}
          onClose={closeRestockForm}
          onSave={handleRestock}
        />
      )}
    </>
  );
}
