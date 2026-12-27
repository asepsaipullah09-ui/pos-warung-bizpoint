// ============================================================================
// Logika Kitchen Display System (KDS): Filter Pesanan Masak & Update Status
// ============================================================================

requireRole('dapur');

let currentFilter = 'Aktif';

function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => toast.classList.remove('show'), 2500);
}

function setKdsFilter(filterMode, btnEl) {
  currentFilter = filterMode;
  document.querySelectorAll('.kds-filter-btn').forEach((b) => b.classList.remove('active'));
  btnEl.classList.add('active');
  renderKitchenTickets();
}

function renderKitchenTickets() {
  const allOrders = getOrders();

  // Ambil hanya transaksi yang memiliki minimal 1 item perlu dimasak/diseduh
  const kitchenOrders = allOrders.filter((order) =>
    order.items.some((item) => item.perluMasak === true)
  );

  // Hitung statistik status
  const waitingCount = kitchenOrders.filter((o) => o.statusDapur === 'Menunggu').length;
  const cookingCount = kitchenOrders.filter((o) => o.statusDapur === 'Dimasak').length;
  const doneCount = kitchenOrders.filter((o) => o.statusDapur === 'Selesai').length;

  document.getElementById('countWaiting').textContent = waitingCount;
  document.getElementById('countCooking').textContent = cookingCount;
  document.getElementById('countDone').textContent = doneCount;

  // Filter tampilan berdasarkan tab aktif
  const filtered = kitchenOrders.filter((o) => {
    if (currentFilter === 'Aktif') {
      return o.statusDapur === 'Menunggu' || o.statusDapur === 'Dimasak';
    }
    return o.statusDapur === currentFilter;
  });

  const grid = document.getElementById('ticketsGrid');

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="empty-kds">
        <h3>Tidak ada antrean pada kategori "${currentFilter}"</h3>
        <p style="margin-top:0.35rem; font-size:0.9rem;">Pesanan baru dari Kasir (Mie masak / Kopi seduh) akan otomatis muncul di sini.</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered
    .map((order) => {
      // Hanya tampilkan item yang perlu dimasak/diseduh di tiket dapur
      const cookItems = order.items.filter((i) => i.perluMasak === true);

      const itemsHtml = cookItems
        .map(
          (i) => `
          <div class="kitchen-item-row">
            <div class="kitchen-item-main">
              <span class="kitchen-qty-badge">${i.qty}x</span>
              <span>${esc(i.nama)}</span>
            </div>
            <div class="kitchen-variant-label">${esc(i.varian)}</div>
            ${i.catatan ? `<div class="kitchen-note-box">Catatan: ${esc(i.catatan)}</div>` : ''}
          </div>
        `
        )
        .join('');

      let badgeClass = 'badge-warning';
      if (order.statusDapur === 'Dimasak') badgeClass = 'badge-info';
      if (order.statusDapur === 'Selesai') badgeClass = 'badge-success';

      let actionButton = '';
      if (order.statusDapur === 'Menunggu') {
        actionButton = `
          <button class="btn btn-accent" style="width:100%;" onclick="updateOrderStatus('${order.id}', 'Dimasak')">
            Mulai Masak / Seduh
          </button>
        `;
      } else if (order.statusDapur === 'Dimasak') {
        actionButton = `
          <button class="btn btn-primary" style="width:100%;" onclick="updateOrderStatus('${order.id}', 'Selesai')">
            Tandai Selesai & Siap Antar
          </button>
        `;
      } else {
        actionButton = `
          <div style="text-align:center; font-size:0.84rem; font-weight:700; color:var(--success);">
            Pesanan Sudah Disajikan
          </div>
        `;
      }

      return `
        <article class="ticket-card status-${order.statusDapur}">
          <div class="ticket-header">
            <div>
              <div class="ticket-id">${order.id}</div>
              <span class="ticket-table">${order.meja}</span>
            </div>
            <div class="ticket-time">
              <span class="badge ${badgeClass}">${order.statusDapur}</span>
              <div style="margin-top:0.3rem;">Masuk: ${order.waktu}</div>
            </div>
          </div>

          <div class="ticket-body">
            ${itemsHtml}
          </div>

          <div class="ticket-footer">
            ${actionButton}
          </div>
        </article>
      `;
    })
    .join('');
}

function updateOrderStatus(orderId, nextStatus) {
  const orders = getOrders();
  const target = orders.find((o) => o.id === orderId);
  if (!target) return;

  target.statusDapur = nextStatus;
  saveOrders(orders);
  renderKitchenTickets();

  if (nextStatus === 'Dimasak') {
    showToast(`${orderId} sedang dimasak!`);
  } else if (nextStatus === 'Selesai') {
    showToast(`${orderId} selesai & siap diantar ke ${target.meja}!`);
  }
}

// Dengarkan perubahan localStorage dari tab Kasir secara real-time
window.addEventListener('storage', (e) => {
  if (e.key === STORAGE_KEYS.ORDERS) {
    const before = JSON.parse(e.oldValue || '[]').length;
    renderKitchenTickets();
    if (getOrders().length > before) showToast('Pesanan baru masuk dari Kasir');
  }
});

// Inisialisasi tampilan setelah data siap
appReady
  .then(() => renderKitchenTickets())
  .catch((error) => {
    console.error('Gagal memuat antrean dapur:', error);
    showToast('Gagal memuat data aplikasi.');
  });