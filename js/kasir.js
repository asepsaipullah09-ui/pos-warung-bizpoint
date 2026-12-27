// ============================================================================
// Logika POS Kasir: Filter Menu, Varian Masak/Eceran, Checkout, Meja & Struk
// ============================================================================

const currentSession = requireRole('kasir');

let activeCategory = 'Semua';
let cart = [];
let selectedItemForModal = null;

// --- NAVIGASI TAB ---
function switchTab(tabId, btnEl) {
  document.querySelectorAll('.tab-section').forEach((sec) => sec.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach((btn) => btn.classList.remove('active'));
  document.getElementById(tabId).classList.add('active');
  btnEl.classList.add('active');

  if (tabId === 'tablesTab') renderTablesGrid();
  if (tabId === 'historyTab') renderHistoryTable();
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => toast.classList.remove('show'), 2600);
}

// --- FILTER & RENDER KATALOG MENU ---
function filterCategory(cat, btnEl) {
  activeCategory = cat;
  document.querySelectorAll('.cat-pill').forEach((p) => p.classList.remove('active'));
  btnEl.classList.add('active');
  renderMenuGrid();
}

function renderMenuGrid() {
  const grid = document.getElementById('menuGrid');
  const keyword = document.getElementById('searchInput').value.trim().toLowerCase();
  const menuList = getMenu();

  const filtered = menuList.filter((item) => {
    const matchCat = activeCategory === 'Semua' || item.kategori === activeCategory;
    const matchKey = item.nama.toLowerCase().includes(keyword);
    return matchCat && matchKey;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<p style="grid-column: 1/-1; text-align:center; color: var(--text-muted); padding: 2rem;">Barang tidak ditemukan.</p>`;
    return;
  }

  grid.innerHTML = filtered
    .map((item) => {
      const stockUnknown =
        item.stok == null ||
        item.stok === '' ||
        !Number.isFinite(Number(item.stok));
      const stockValue = stockUnknown ? null : Number(item.stok);
      const isExpired =
        item.status !== 'Aktif' ||
        stockUnknown ||
        !Number.isFinite(stockValue) ||
        stockValue <= 0;
      const fallbackImage = getMenuFallbackImagePath(item);
      const imagePath = getMenuImagePath(item).replace(/&/g, '&amp;');
      let priceLabel = formatRupiah(item.hargaMentah);
      let subLabel = '';

      if (item.kategori === 'Mie Instan') {
        subLabel = `Masak: ${formatRupiah(item.hargaMasak)}${item.hargaTelur > 0 ? ' | +Telur: ' + formatRupiah(item.hargaTelur) : ''}`;
      } else if (item.kategori === 'Minuman & Kopi' && item.bisaMasak) {
        subLabel = `Seduh: ${formatRupiah(item.hargaMasak)}`;
      } else if (item.kategori === 'Rokok' && item.hargaEceran > 0) {
        subLabel = `Eceran: ${formatRupiah(item.hargaEceran)}/btg`;
      }

      const stockDisplay = stockUnknown
        ? 'Belum diverifikasi'
        : item.kategori === 'Rokok'
        ? `${Number((stockValue * Math.max(1, Number(item.isi) || 1)).toFixed(4)).toLocaleString('id-ID', { maximumFractionDigits: 4 })} batang`
        : `${stockValue.toLocaleString('id-ID', { maximumFractionDigits: 1 })} ${item.satuan || 'unit'}`;

      const stokBadge = item.status !== 'Aktif'
        ? `<span class="badge badge-danger">${esc(item.status)}</span>`
        : stockUnknown || !Number.isFinite(stockValue)
        ? `<span class="badge badge-warning">Stok belum diverifikasi</span>`
        : stockValue <= 0
        ? `<span class="badge badge-danger">Habis</span>`
        : `<span class="badge ${stockValue <= Number(item.stokMin) ? 'badge-warning' : 'badge-success'}">Stok: ${stockDisplay}</span>`;

      return `
        <div class="menu-card ${isExpired ? 'disabled' : ''}" role="button" tabindex="${isExpired ? -1 : 0}" aria-disabled="${isExpired}" onclick="${isExpired ? '' : `handleSelectMenu('${item.id}')`}">
          <div class="menu-image">
            <img
              src="${imagePath}"
              alt=""
              loading="lazy"
              onerror="this.onerror=null;this.src='${fallbackImage}'"
            />
          </div>
          <div class="menu-card-content">
            <span class="menu-cat-tag">${item.kategori}</span>
            <div class="menu-title">${esc(item.nama)}</div>
            <div class="menu-price-info">${priceLabel} <small style="font-weight:400; color:var(--text-muted);">(${item.kategori === 'Mie Instan' || item.kategori === 'Minuman & Kopi' ? 'Mentah' : item.satuan})</small></div>
            ${subLabel ? `<div class="menu-sub-price">${subLabel}</div>` : ''}
          </div>
          <div class="menu-footer">
            ${stokBadge}
            <strong style="color: var(--primary);">${isExpired ? '-' : '+ Tambah'}</strong>
          </div>
        </div>
      `;
    })
    .join('');
}

// --- PILIH ITEM & MODAL VARIAN ---
function handleSelectMenu(itemId) {
  const item = getMenu().find((m) => m.id === itemId);
  if (!item) return;

  // Cek apakah item punya pilihan varian (Mie, Minuman Seduh, atau Rokok Eceran)
  const hasVariants =
    item.bisaMasak || (item.kategori === 'Rokok' && item.hargaEceran > 0);

  if (!hasVariants) {
    addToCart({
      itemId: item.id,
      nama: item.nama,
      kategori: item.kategori,
      varian: item.satuan,
      harga: item.hargaMentah,
      perluMasak: false,
      pengurangStok: 1,
      catatan: ''
    });
    return;
  }

  selectedItemForModal = item;
  document.getElementById('modalItemName').textContent = item.nama;
  document.getElementById('itemNote').value = '';
  document.getElementById('customVariantPrice').value = '';
  document.getElementById('customMieQty').value = '1';
  document.getElementById('customVariantFields').style.display = 'none';

  const optionsContainer = document.getElementById('variantOptions');
  const noteGroup = document.getElementById('noteInputGroup');
  let optionsHTML = '';

  if (item.kategori === 'Mie Instan') {
    noteGroup.style.display = 'block';

    // Varian 1: Masak Biasa.
    optionsHTML += `
      <label class="variant-radio">
        <span>
          <input type="radio" name="varianOpt"
            value="Masak Biasa"
            data-price="${item.hargaMasak}"
            data-cook="true"
            checked />
          Masak Biasa (Dapur)
        </span>
        <strong>${formatRupiah(item.hargaMasak)}</strong>
      </label>
    `;

    // Varian 2: Masak + Telur.
    if (item.hargaTelur > 0) {
      optionsHTML += `
        <label class="variant-radio">
          <span>
            <input type="radio" name="varianOpt"
              value="Masak + Telur"
              data-price="${item.hargaTelur}"
              data-cook="true" />
            Masak + Telur (Dapur)
          </span>
          <strong>${formatRupiah(item.hargaTelur)}</strong>
        </label>
      `;
    }

    // Varian 3: Mentah.
    optionsHTML += `
      <label class="variant-radio">
        <span>
          <input type="radio" name="varianOpt"
            value="Mentah (Bawa Pulang)"
            data-price="${item.hargaMentah}"
            data-cook="false" />
          Mentah (Bawa Pulang)
        </span>
        <strong>${formatRupiah(item.hargaMentah)}</strong>
      </label>
    `;

    // Varian 4: Lain-lain.
    optionsHTML += `
      <label class="variant-radio">
        <span>
          <input type="radio" name="varianOpt"
            value="Lain-lain"
            data-price="0"
            data-cook="true"
            data-custom="true" />
          Lain-lain (Harga dan komposisi sendiri)
        </span>
        <strong>Harga manual</strong>
      </label>
    `;
  } else if (item.kategori === 'Minuman & Kopi') {
    noteGroup.style.display = 'block';
    optionsHTML += `
      <label class="variant-radio">
        <span><input type="radio" name="varianOpt" value="Seduh Panas / Es" data-price="${item.hargaMasak}" data-cook="true" checked /> Seduh Gelas (Dapur)</span>
        <strong>${formatRupiah(item.hargaMasak)}</strong>
      </label>
      <label class="variant-radio">
        <span><input type="radio" name="varianOpt" value="Sachet Mentah" data-price="${item.hargaMentah}" data-cook="false" /> Sachet Mentah</span>
        <strong>${formatRupiah(item.hargaMentah)}</strong>
      </label>
    `;
  } else if (item.kategori === 'Rokok') {
    noteGroup.style.display = 'none';

    const isiPerBungkus = Math.max(1, Number(item.isi) || 1);

    optionsHTML += `
      <label class="variant-radio">
        <span>
          <input type="radio" name="varianOpt"
            value="1 Bungkus (${isiPerBungkus} btg)"
            data-price="${item.hargaMentah}"
            data-cook="false"
            data-stock="1"
            checked />
          Per Bungkus (${isiPerBungkus} batang)
        </span>
        <strong>${formatRupiah(item.hargaMentah)}</strong>
      </label>
    `;

    if (Number(item.hargaEceran) > 0) {
      optionsHTML += `
        <label class="variant-radio">
          <span>
            <input type="radio" name="varianOpt"
              value="Eceran 1 Batang"
              data-price="${item.hargaEceran}"
              data-cook="false"
              data-stock="${1 / isiPerBungkus}" />
            Eceran Per Batang
          </span>
          <strong>${formatRupiah(item.hargaEceran)}</strong>
        </label>
      `;
    }
  }

  optionsContainer.innerHTML = optionsHTML;

  optionsContainer
    .querySelectorAll('input[name="varianOpt"]')
    .forEach((input) => {
      input.addEventListener('change', toggleCustomVariantFields);
    });

  toggleCustomVariantFields();
  document.getElementById('variantModal').classList.add('active');
}

function toggleCustomVariantFields() {
  const chosen = document.querySelector('input[name="varianOpt"]:checked');
  const isCustom = chosen && chosen.dataset.custom === 'true';

  const fields = document.getElementById('customVariantFields');
  const label = document.getElementById('itemNoteLabel');

  if (fields) {
    fields.style.display = isCustom ? 'block' : 'none';
  }

  if (label) {
    label.textContent = isCustom
      ? 'Catatan Komposisi untuk Dapur (Wajib)'
      : 'Catatan untuk Dapur (Opsional)';
  }
}

function confirmAddVariant() {
  if (!selectedItemForModal) return;

  const chosen = document.querySelector('input[name="varianOpt"]:checked');
  if (!chosen) return;

  let varianLabel = chosen.value;
  let harga = Number(chosen.dataset.price);
  const perluMasak = chosen.dataset.cook === 'true';

  let pengurangStok = chosen.dataset.stock
    ? Number(chosen.dataset.stock)
    : 1;

  let catatan = perluMasak
    ? document.getElementById('itemNote').value.trim()
    : '';

  if (chosen.dataset.custom === 'true') {
    const customPrice = Number(
      document.getElementById('customVariantPrice').value
    );

    const jumlahMie = Number(
      document.getElementById('customMieQty').value
    );

    if (!Number.isFinite(customPrice) || customPrice <= 0 ||
        !Number.isInteger(customPrice)) {
      showToast('Masukkan harga jual yang valid.');
      return;
    }

    if (!Number.isInteger(jumlahMie) || jumlahMie < 1) {
      showToast('Jumlah mie harus bilangan bulat minimal 1.');
      return;
    }

    if (!catatan) {
      showToast('Masukkan catatan komposisi untuk Dapur.');
      return;
    }

    harga = customPrice;
    pengurangStok = jumlahMie;
    varianLabel = `Lain-lain (${jumlahMie} mie)`;
  }

  addToCart({
    itemId: selectedItemForModal.id,
    nama: selectedItemForModal.nama,
    kategori: selectedItemForModal.kategori,
    varian: varianLabel,
    harga,
    perluMasak,
    pengurangStok,
    catatan
  });

  closeModal('variantModal');
}

function closeModal(modalId) {
  document.getElementById(modalId).classList.remove('active');
}

// --- KERANJANG BELANJA ---
function addToCart(entry) {
  const menuItem = getMenu().find((m) => m.id === entry.itemId);
  if (!menuItem || menuItem.stok == null || !Number.isFinite(Number(menuItem.stok))) {
    showToast(`Stok ${entry.nama} belum diverifikasi oleh Owner!`);
    return;
  }

  const existingIdx = cart.findIndex(
    (c) => c.itemId === entry.itemId && c.varian === entry.varian && c.catatan === entry.catatan &&
      c.harga === entry.harga && c.pengurangStok === entry.pengurangStok
  );

  const currentUsedStock = cart
    .filter((c) => c.itemId === entry.itemId)
    .reduce((sum, c) => sum + c.qty * c.pengurangStok, 0);

  if (currentUsedStock + entry.pengurangStok > Number(menuItem.stok)) {
    showToast(`Stok ${entry.nama} tidak mencukupi!`);
    return;
  }

  if (existingIdx > -1) {
    cart[existingIdx].qty += 1;
  } else {
    cart.push({ ...entry, qty: 1 });
  }

  renderCart();
  showToast(`+ ${entry.nama} (${entry.varian})`);
}

function changeCartQty(index, delta) {
  const itemInCart = cart[index];
  if (!itemInCart) return;

  if (delta > 0) {
    const menuItem = getMenu().find((m) => m.id === itemInCart.itemId);
    const currentUsedStock = cart
      .filter((c) => c.itemId === itemInCart.itemId)
      .reduce((sum, c) => sum + c.qty * c.pengurangStok, 0);

    if (!menuItem || menuItem.stok == null || !Number.isFinite(Number(menuItem.stok))) {
      showToast(`Stok ${itemInCart.nama} belum diverifikasi!`);
      return;
    }

    if (currentUsedStock + itemInCart.pengurangStok > Number(menuItem.stok)) {
      showToast(`Stok ${itemInCart.nama} maksimal tercapai!`);
      return;
    }
  }

  itemInCart.qty += delta;
  if (itemInCart.qty <= 0) {
    cart.splice(index, 1);
  }
  renderCart();
}

function clearCart() {
  cart = [];
  document.getElementById('cashReceived').value = '';
  renderCart();
}

function getCartTotals() {
  const totalQty = cart.reduce((sum, c) => sum + c.qty, 0);
  const totalPrice = cart.reduce((sum, c) => sum + c.qty * c.harga, 0);
  return { totalQty, totalPrice };
}

function renderCart() {
  const container = document.getElementById('cartItems');
  const { totalQty, totalPrice } = getCartTotals();

  document.getElementById('totalQty').textContent = `${totalQty} item`;
  const totalEl = document.getElementById('totalPrice');
  if (totalEl.textContent !== formatRupiah(totalPrice)) {
    totalEl.classList.remove('bump');
    void totalEl.offsetWidth;
    totalEl.classList.add('bump');
  }
  totalEl.style.display = 'inline-block';
  totalEl.textContent = formatRupiah(totalPrice);
  document.getElementById('qrisPaymentTotal').textContent = formatRupiah(totalPrice);
  document.getElementById('checkoutBtn').disabled = cart.length === 0;

  if (cart.length === 0) {
    container.innerHTML = `<div class="cart-empty">Belum ada item dipilih.<br />Klik produk di sebelah kiri untuk menambahkan.</div>`;
    updateChange();
    return;
  }

  container.innerHTML = cart
    .map(
      (c, idx) => `
      <div class="cart-item">
        <div class="cart-item-info">
          <strong>${esc(c.nama)}</strong>
          <span class="cart-item-variant">${esc(c.varian)}</span>
          ${c.catatan ? `<div class="cart-item-note">Catatan: "${esc(c.catatan)}"</div>` : ''}
          <div style="font-size: 0.82rem; color: var(--primary); font-weight: 700; margin-top: 0.25rem;">
            ${formatRupiah(c.harga * c.qty)}
          </div>
        </div>
        <div class="cart-qty-ctrl">
          <button class="qty-btn" onclick="changeCartQty(${idx}, -1)">-</button>
          <span style="font-weight: 700; min-width: 20px; text-align: center;">${c.qty}</span>
          <button class="qty-btn" onclick="changeCartQty(${idx}, 1)">+</button>
        </div>
      </div>
    `
    )
    .join('');

  updateChange();
}

// --- MEJA & PEMBAYARAN ---
function populateTableDropdown() {
  const select = document.getElementById('tableSelect');
  const tables = getTables();
  select.innerHTML = tables
    .map(
      (t) =>
        `<option value="${t.id}" ${t.status === 'Kosong' ? '' : 'disabled'}>${t.nama} — ${t.status === 'Kosong' ? 'Tersedia' : 'Terisi (' + t.orderId + ')'}</option>`
    )
    .join('');
  select.value = String((tables.find((t) => t.status === 'Kosong') || {}).id || '');
}

function toggleTableSelect() {
  const service = document.getElementById('serviceType').value;
  document.getElementById('tableSelectGroup').style.display = service === 'Dine-in' ? 'block' : 'none';
}

function toggleCashInput() {
  const method = document.getElementById('paymentMethod').value;
  document.getElementById('cashInputGroup').style.display = method === 'Tunai' ? 'block' : 'none';
  document.getElementById('qrisPaymentInfo').classList.toggle('show', method === 'QRIS');
}

function updateChange() {
  const { totalPrice } = getCartTotals();
  const cash = Number(document.getElementById('cashReceived').value || 0);
  const change = cash - totalPrice;
  const changeEl = document.getElementById('changeAmount');

  if (cash === 0) {
    changeEl.textContent = 'Rp0';
    changeEl.style.color = 'var(--text-muted)';
  } else if (change < 0) {
    changeEl.textContent = `Kurang ${formatRupiah(Math.abs(change))}`;
    changeEl.style.color = 'var(--danger)';
  } else {
    changeEl.textContent = formatRupiah(change);
    changeEl.style.color = 'var(--success)';
  }
}

// --- PROSES CHECKOUT & KIRIM KE DAPUR ---
function processCheckout() {
  if (cart.length === 0) return;

  const { totalPrice } = getCartTotals();
  const serviceType = document.getElementById('serviceType').value;
  const tableId = serviceType === 'Dine-in' ? Number(document.getElementById('tableSelect').value) : null;
  const paymentMethod = document.getElementById('paymentMethod').value;
  const cashReceived = paymentMethod === 'Tunai' ? Number(document.getElementById('cashReceived').value || 0) : totalPrice;

  if (paymentMethod === 'Tunai' && cashReceived < totalPrice) {
    showToast('Nominal uang tunai kurang dari total tagihan!');
    return;
  }

  if (serviceType === 'Dine-in') {
    const meja = getTables().find((t) => t.id === tableId);
    if (!meja || meja.status !== 'Kosong') {
      showToast('Pilih meja yang masih kosong, atau ganti ke bawa pulang.');
      populateTableDropdown();
      return;
    }
  }

  // 1. Validasi ulang stok sebelum transaksi disimpan
  const menuList = getMenu();
  const stockRequirements = new Map();

  cart.forEach((c) => {
    const current = stockRequirements.get(c.itemId) || {
      qty: 0,
      nama: c.nama
    };
    current.qty += c.qty * c.pengurangStok;
    stockRequirements.set(c.itemId, current);
  });

  for (const [itemId, requirement] of stockRequirements) {
    const target = menuList.find((m) => m.id === itemId);

    if (
      !target ||
      target.stok == null ||
      !Number.isFinite(Number(target.stok)) ||
      Number(target.stok) < requirement.qty
    ) {
      showToast(`Stok ${requirement.nama} belum tersedia atau tidak mencukupi!`);
      return;
    }
  }

  // 2. Potong stok setelah seluruh item lolos validasi
  cart.forEach((c) => {
    const target = menuList.find((m) => m.id === c.itemId);
    target.stok = Math.max(
      0,
      Number((Number(target.stok) - c.qty * c.pengurangStok).toFixed(4))
    );
  });
  saveMenu(menuList);

  // 2. Buat objek transaksi baru
  const orderId = generateOrderId();
  const hasKitchenItem = cart.some((c) => c.perluMasak);
  const tables = getTables();
  const tableObj = tableId ? tables.find((t) => t.id === tableId) : null;

  const newOrder = {
    id: orderId,
    waktu: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    tanggal: new Date().toLocaleDateString('id-ID'),
    layanan: serviceType,
    meja: tableObj ? tableObj.nama : 'Takeaway',
    mejaId: tableId,
    items: JSON.parse(JSON.stringify(cart)),
    total: totalPrice,
    metodeBayar: paymentMethod,
    bayar: cashReceived,
    kembalian: cashReceived - totalPrice,
    statusDapur: hasKitchenItem ? 'Menunggu' : 'Selesai', // Langsung selesai jika hanya beli rokok/kelontongan
    kasir: currentSession ? currentSession.nama : 'Kasir'
  };

  const orders = getOrders();
  orders.unshift(newOrder);
  saveOrders(orders);

  // 3. Tandai meja menjadi Terisi jika Dine-in
  if (tableObj) {
    tableObj.status = 'Terisi';
    tableObj.orderId = orderId;
    saveTables(tables);
  }

  // 4. Tampilkan Struk & Reset Keranjang
  showReceipt(newOrder);
  clearCart();
  renderMenuGrid();
  populateTableDropdown();
  showToast(
    hasKitchenItem
      ? `Transaksi ${orderId} sukses & dikirim ke Dapur!`
      : `Transaksi ${orderId} sukses!`
  );
}

// --- RENDER STRUK DIGITAL ---
function showReceipt(order) {
  const itemsHtml = order.items
    .map(
      (i) => `
      <div>
        <div>${esc(i.nama)} (${esc(i.varian)})</div>
        <div class="receipt-row">
          <span>${i.qty} x ${formatRupiah(i.harga)}</span>
          <span>${formatRupiah(i.qty * i.harga)}</span>
        </div>
      </div>
    `
    )
    .join('');

  document.getElementById('receiptContent').innerHTML = `
    <div class="receipt-center">
      <strong>WARMINDO Warkop Tri Sekawan</strong><br />
      Warkop &amp; Foodcourt<br />
      ==============================
    </div>
    <div>No Order : ${order.id}</div>
    <div>Waktu    : ${order.tanggal} ${order.waktu}</div>
    <div>Layanan  : ${order.meja}</div>
    <div>Kasir    : ${order.kasir}</div>
    <div class="receipt-line"></div>
    ${itemsHtml}
    <div class="receipt-line"></div>
    <div class="receipt-row"><strong>TOTAL</strong><strong>${formatRupiah(order.total)}</strong></div>
    <div class="receipt-row"><span>Bayar (${order.metodeBayar})</span><span>${formatRupiah(order.bayar)}</span></div>
    <div class="receipt-row"><span>Kembali</span><span>${formatRupiah(order.kembalian)}</span></div>
    <div class="receipt-line"></div>
    <div class="receipt-center">Terima kasih atas kunjungan Anda!</div>
  `;

  document.getElementById('receiptModal').classList.add('active');
}

// --- DENAH MEJA FOODCOURT ---
function renderTablesGrid() {
  const grid = document.getElementById('tablesGrid');
  const tables = getTables();

  grid.innerHTML = tables
    .map((t) => {
      const isOccupied = t.status === 'Terisi';
      return `
        <div class="table-card ${isOccupied ? 'occupied' : 'empty'}">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.5rem;">
            <strong style="font-size:1.05rem;">${t.nama}</strong>
            <span class="badge ${isOccupied ? 'badge-warning' : 'badge-success'}">${t.status}</span>
          </div>
          <p style="font-size:0.84rem; color:var(--text-muted); margin-bottom:0.85rem;">
            ${isOccupied ? `Pesanan aktif: <strong>${t.orderId}</strong>` : 'Siap ditempati pelanggan'}
          </p>
          ${
            isOccupied
              ? `<button class="btn btn-outline" style="width:100%; font-size:0.82rem;" onclick="freeTable(${t.id})">Tandai Kosong</button>`
              : ''
          }
        </div>
      `;
    })
    .join('');
}

function freeTable(tableId) {
  const tables = getTables();
  const target = tables.find((t) => t.id === tableId);
  if (target) {
    target.status = 'Kosong';
    target.orderId = null;
    saveTables(tables);
    renderTablesGrid();
    populateTableDropdown();
    showToast(`${target.nama} sekarang kosong.`);
  }
}

// --- RIWAYAT TRANSAKSI ---
function renderHistoryTable() {
  const tbody = document.getElementById('historyTableBody');
  const orders = getOrders();

  if (orders.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:var(--text-muted); padding:1.5rem;">Belum ada transaksi hari ini.</td></tr>`;
    return;
  }

  tbody.innerHTML = orders
    .map((o) => {
      const detail = o.items.map((i) => `${i.qty}x ${esc(i.nama)} (${esc(i.varian)})`).join(', ');
      let statusBadge = 'badge-success';
      if (o.statusDapur === 'Menunggu') statusBadge = 'badge-warning';
      if (o.statusDapur === 'Dimasak') statusBadge = 'badge-info';

      return `
        <tr>
          <td><strong>${o.id}</strong></td>
          <td>${o.waktu}</td>
          <td>${o.meja}</td>
          <td>${detail}</td>
          <td><strong>${formatRupiah(o.total)}</strong></td>
          <td><span class="badge ${statusBadge}">${o.statusDapur}</span></td>
          <td>
            <button class="btn btn-outline" style="padding:0.3rem 0.65rem; font-size:0.8rem;" onclick="reprintReceipt('${o.id}')">
              Struk
            </button>
          </td>
        </tr>
      `;
    })
    .join('');
}

function reprintReceipt(orderId) {
  const order = getOrders().find((o) => o.id === orderId);
  if (order) showReceipt(order);
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.active').forEach((m) => m.classList.remove('active'));
  }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('menu-card')) {
    e.preventDefault();
    e.target.click();
  }
});

// --- INISIALISASI HALAMAN KASIR ---
appReady
  .then(() => {
    renderMenuGrid();
    populateTableDropdown();
  })
  .catch((error) => {
    console.error('Gagal memuat katalog kasir:', error);
    showToast('Gagal memuat data katalog. Periksa server dan file JSON.');
  });