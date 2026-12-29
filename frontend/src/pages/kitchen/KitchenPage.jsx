import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import ResponsiveSidebar from '../../components/layout/ResponsiveSidebar';

import {
  appReady,
  getOrders,
  saveOrders,
  STORAGE_KEYS,
} from '../../services/storageService';

import {
  getCurrentSession,
  getDashboardPath,
  logoutUser,
} from '../../services/authService';

import '../../styles/legacy/global.css';
import '../../styles/legacy/dapur.css';

const FILTERS = [
  { id: 'Aktif', label: 'Antrean Aktif' },
  { id: 'Menunggu', label: 'Menunggu' },
  { id: 'Dimasak', label: 'Sedang Dimasak' },
  { id: 'Selesai', label: 'Selesai' },
];

export default function KitchenPage() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [currentFilter, setCurrentFilter] = useState('Aktif');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const toastTimerRef = useRef(null);

  const showToast = useCallback((message) => {
    setToast(message);

    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }

    toastTimerRef.current = window.setTimeout(() => {
      setToast('');
      toastTimerRef.current = null;
    }, 2500);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const session = getCurrentSession();

    if (!session) {
      navigate('/login', { replace: true });
      return undefined;
    }

    if (session.role !== 'dapur') {
      navigate(getDashboardPath(session.role) || '/login', {
        replace: true,
      });
      return undefined;
    }

    function handleStorageChange(event) {
      if (event.key !== STORAGE_KEYS.ORDERS) return;

      const oldOrders = JSON.parse(event.oldValue || '[]');
      const latestOrders = getOrders();

      setOrders(latestOrders);

      if (latestOrders.length > oldOrders.length) {
        showToast('Pesanan baru masuk dari Kasir.');
      }
    }

    window.addEventListener('storage', handleStorageChange);

    appReady
      .then(() => {
        if (cancelled) return;

        setOrders(getOrders());
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;

        setError(err.message || 'Gagal memuat antrean Dapur.');
        setLoading(false);
      });

    return () => {
      cancelled = true;
      window.removeEventListener('storage', handleStorageChange);

      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [navigate, showToast]);

  function handleLogout() {
    logoutUser();
    navigate('/login', { replace: true });
  }

  function refreshOrders() {
    setOrders(getOrders());
    showToast('Antrean berhasil dimuat ulang.');
  }

  function updateOrderStatus(orderId, nextStatus) {
    const latestOrders = getOrders();

    const target = latestOrders.find(
      (order) => order.id === orderId
    );

    if (!target) {
      showToast('Pesanan tidak ditemukan.');
      setOrders(latestOrders);
      return;
    }

    const hasKitchenItems = (target.items || []).some(
      (item) => item.perluMasak === true
    );

    if (!hasKitchenItems) {
      showToast('Pesanan ini tidak memerlukan proses Dapur.');
      return;
    }

    const validTransition =
      (target.statusDapur === 'Menunggu' &&
        nextStatus === 'Dimasak') ||
      (target.statusDapur === 'Dimasak' &&
        nextStatus === 'Selesai');

    if (!validTransition) {
      showToast('Perubahan status pesanan tidak valid.');
      setOrders(latestOrders);
      return;
    }

    target.statusDapur = nextStatus;

    saveOrders(latestOrders);
    setOrders(latestOrders);

    if (nextStatus === 'Dimasak') {
      showToast(`${orderId} sedang dimasak!`);
    } else {
      showToast(`${orderId} selesai dan siap diantar ke ${target.meja}!`);
    }
  }

  const kitchenOrders = orders.filter((order) =>
    (order.items || []).some(
      (item) => item.perluMasak === true
    )
  );

  const waitingCount = kitchenOrders.filter(
    (order) => order.statusDapur === 'Menunggu'
  ).length;

  const cookingCount = kitchenOrders.filter(
    (order) => order.statusDapur === 'Dimasak'
  ).length;

  const doneCount = kitchenOrders.filter(
    (order) => order.statusDapur === 'Selesai'
  ).length;

  const filteredOrders = kitchenOrders.filter((order) => {
    if (currentFilter === 'Aktif') {
      return (
        order.statusDapur === 'Menunggu' ||
        order.statusDapur === 'Dimasak'
      );
    }

    return order.statusDapur === currentFilter;
  });

  if (loading) {
    return (
      <main className="kds-container">
        Memuat Kitchen Display System...
      </main>
    );
  }

  if (error) {
    return (
      <main className="kds-container" role="alert">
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
              <h1>Kitchen Display System (KDS)</h1>
              <span className="subtitle">
                Antrean Masak Mie Instan & Seduh Minuman
              </span>
            </div>
          </div>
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

      <main className="kds-container">
        {/* Statistik antrean */}
        <section className="kds-stats">
          <div className="stat-card waiting">
            <div>
              <span>Menunggu Dimasak</span>
              <div
                style={{
                  fontSize: '0.78rem',
                  color: 'var(--text-muted)',
                }}
              >
                Pesanan baru dari kasir
              </div>
            </div>

            <strong>{waitingCount}</strong>
          </div>

          <div className="stat-card cooking">
            <div>
              <span>Sedang Dimasak / Diseduh</span>
              <div
                style={{
                  fontSize: '0.78rem',
                  color: 'var(--text-muted)',
                }}
              >
                Sedang diproses di dapur
              </div>
            </div>

            <strong>{cookingCount}</strong>
          </div>

          <div className="stat-card done">
            <div>
              <span>Selesai Disajikan</span>
              <div
                style={{
                  fontSize: '0.78rem',
                  color: 'var(--text-muted)',
                }}
              >
                Siap antar / sudah selesai
              </div>
            </div>

            <strong>{doneCount}</strong>
          </div>
        </section>

        {/* Filter antrean */}
        <div className="kds-toolbar">
          <div className="kds-filter-group">
            {FILTERS.map((filter) => (
              <button
                key={filter.id}
                type="button"
                className={`kds-filter-btn ${
                  currentFilter === filter.id ? 'active' : ''
                }`}
                onClick={() => setCurrentFilter(filter.id)}
              >
                {filter.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="btn btn-outline"
            onClick={refreshOrders}
          >
            Muat Ulang Antrean
          </button>
        </div>

        {/* Tiket pesanan */}
        <section className="tickets-grid">
          {filteredOrders.length === 0 ? (
            <div className="empty-kds">
              <h3>
                Tidak ada antrean pada kategori "{currentFilter}"
              </h3>

              <p
                style={{
                  marginTop: '0.35rem',
                  fontSize: '0.9rem',
                }}
              >
                Pesanan baru dari Kasir (Mie masak / Kopi seduh)
                akan otomatis muncul di sini.
              </p>
            </div>
          ) : (
            filteredOrders.map((order) => {
              const cookItems = (order.items || []).filter(
                (item) => item.perluMasak === true
              );

              const badgeClass =
                order.statusDapur === 'Dimasak'
                  ? 'badge-info'
                  : order.statusDapur === 'Selesai'
                    ? 'badge-success'
                    : 'badge-warning';

              return (
                <article
                  className={`ticket-card status-${order.statusDapur}`}
                  key={order.id}
                >
                  <div className="ticket-header">
                    <div>
                      <div className="ticket-id">
                        {order.id}
                      </div>

                      <span className="ticket-table">
                        {order.meja}
                      </span>
                    </div>

                    <div className="ticket-time">
                      <span className={`badge ${badgeClass}`}>
                        {order.statusDapur}
                      </span>

                      <div style={{ marginTop: '0.3rem' }}>
                        Masuk: {order.waktu}
                      </div>
                    </div>
                  </div>

                  <div className="ticket-body">
                    {cookItems.map((item, index) => (
                      <div
                        className="kitchen-item-row"
                        key={`${item.itemId}-${index}`}
                      >
                        <div className="kitchen-item-main">
                          <span className="kitchen-qty-badge">
                            {item.qty}x
                          </span>

                          <span>{item.nama}</span>
                        </div>

                        <div className="kitchen-variant-label">
                          {item.varian}
                        </div>

                        {item.catatan && (
                          <div className="kitchen-note-box">
                            Catatan: {item.catatan}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="ticket-footer">
                    {order.statusDapur === 'Menunggu' && (
                      <button
                        type="button"
                        className="btn btn-accent"
                        style={{ width: '100%' }}
                        onClick={() =>
                          updateOrderStatus(order.id, 'Dimasak')
                        }
                      >
                        Mulai Masak / Seduh
                      </button>
                    )}

                    {order.statusDapur === 'Dimasak' && (
                      <button
                        type="button"
                        className="btn btn-primary"
                        style={{ width: '100%' }}
                        onClick={() =>
                          updateOrderStatus(order.id, 'Selesai')
                        }
                      >
                        Tandai Selesai & Siap Antar
                      </button>
                    )}

                    {order.statusDapur === 'Selesai' && (
                      <div
                        style={{
                          textAlign: 'center',
                          fontSize: '0.84rem',
                          fontWeight: 700,
                          color: 'var(--success)',
                        }}
                      >
                        Pesanan Sudah Disajikan
                      </div>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </section>
      </main>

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
