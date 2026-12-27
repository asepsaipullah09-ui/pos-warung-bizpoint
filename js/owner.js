// ============================================================================
// Logika Dashboard Owner: KPI Profit, Peringatan Stok, CRUD Menu & Export CSV
// ============================================================================

requireRole('owner');

function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => toast.classList.remove('show'), 2600);
}

// Stok internal rokok disimpan dalam ekuivalen bungkus.
// Form Owner menampilkan jumlah batang fisik.
function getStockInputValue(item) {
  if (item.stok == null || item.stok === '') return '';

  const stock = Number(item.stok);
  if (!Number.isFinite(stock)) return '';

  if (item.kategori === 'Rokok') {
    const isi = Math.max(1, Number(item.isi) || 1);
    return Number((stock * isi).toFixed(6));
  }

  return stock;
}

function formatStockNumber(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return '0';

  return Number(number.toFixed(4)).toLocaleString('id-ID', {
    maximumFractionDigits: 4
  });
}

function formatOwnerStock(item) {
  const stock = Number(item.stok);
  if (!Number.isFinite(stock)) return 'Belum diverifikasi';

  if (item.kategori === 'Rokok') {
    const isi = Math.max(1, Number(item.isi) || 1);
    return `${formatStockNumber(stock * isi)} batang`;
  }

  return `${formatStockNumber(stock)} ${item.satuan || 'unit'}`;
}

function formatMinimumStock(item) {
  const minimum = Number(item.stokMin || 0);

  if (item.kategori === 'Rokok') {
    return `${formatStockNumber(minimum)} bungkus`;
  }

  return `${formatStockNumber(minimum)} ${item.satuan || 'unit'}`;
}

function switchOwnerTab(tabId, btnEl) {
  document.querySelectorAll('.tab-section').forEach((s) => s.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
  document.getElementById(tabId).classList.add('active');
  btnEl.classList.add('active');

  if (tabId === 'reportTab') renderSalesReport();
}

function closeOwnerModal(id) {
  document.getElementById(id).classList.remove('active');
}

// --- HITUNG KPI & ALERT STOK ---
function refreshOwnerDashboard() {
  const menuList = getMenu();
  const orders = getOrders();

  // Hitung omzet & estimasi laba bersih
  let totalOmzet = 0;
  let totalModal = 0;

  orders.forEach((order) => {
    totalOmzet += order.total;
    order.items.forEach((item) => {
      const refMenu = menuList.find((m) => m.id === item.itemId);
      const unitModal = refMenu ? refMenu.modal * item.pengurangStok : 0;
      totalModal += unitModal * item.qty;
    });
  });

  const estProfit = Math.max(0, totalOmzet - totalModal);

  // Pisahkan stok yang belum diverifikasi, menipis, dan barang tidak aktif
  const unverifiedItems = menuList.filter(
    (m) => m.status === 'Aktif' &&
      (m.stok == null || m.stok === '' || !Number.isFinite(Number(m.stok)))
  );
  const lowStockItems = menuList.filter(
    (m) => m.status === 'Aktif' &&
      m.stok != null &&
      Number.isFinite(Number(m.stok)) &&
      Number(m.stok) <= Number(m.stokMin)
  );
  const inactiveItems = menuList.filter((m) => m.status !== 'Aktif');

  document.getElementById('kpiOmzet').textContent = formatRupiah(totalOmzet);
  document.getElementById('kpiProfit').textContent = formatRupiah(estProfit);
  document.getElementById('kpiOrders').textContent = `${orders.length} Transaksi`;
  document.getElementById('kpiAlertCount').textContent =
    `${unverifiedItems.length + lowStockItems.length + inactiveItems.length} Item`;

  const banner = document.getElementById('lowStockBanner');
  const tagsBox = document.getElementById('lowStockTags');
  const attentionItems = [
    ...unverifiedItems.map((i) =>
      `<span class="alert-tag">${esc(i.nama)} (Stok belum diverifikasi)</span>`
    ),
    ...lowStockItems.map((i) =>
      `<span class="alert-tag">${esc(i.nama)} (Sisa: ${formatOwnerStock(i)} / Min: ${formatMinimumStock(i)})</span>`
    )
  ];

  if (attentionItems.length > 0) {
    banner.classList.add('show');
    tagsBox.innerHTML = attentionItems.join('');
  } else {
    banner.classList.remove('show');
    tagsBox.innerHTML = '';
  }

  renderOwnerMenuTable();
  renderSalesReport();
}

// --- RENDER TABEL INVENTARIS MENU ---
function renderOwnerMenuTable() {
  const tbody = document.getElementById('ownerMenuBody');
  const catFilter = document.getElementById('ownerCatFilter').value;
  const keyword = document.getElementById('ownerSearch').value.trim().toLowerCase();
  const menuList = getMenu();

  const filtered = menuList.filter((item) => {
    const matchCat = catFilter === 'Semua' || item.kategori === catFilter;
    const matchKey =
      item.nama.toLowerCase().includes(keyword) || item.id.toLowerCase().includes(keyword);
    return matchCat && matchKey;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="9" style="text-align:center; padding:1.5rem; color:var(--text-muted);">Data barang tidak ditemukan.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered
    .map((m) => {
      const stockUnknown = m.stok == null || m.stok === '' ||
        !Number.isFinite(Number(m.stok));
      const isLow = m.status === 'Aktif' && !stockUnknown &&
        Number(m.stok) <= Number(m.stokMin);
      const isExpired = m.status !== 'Aktif';
      const imagePath = getMenuImagePath(m);
      const fallbackImage = getMenuFallbackImagePath(m);

      let hargaDetail = `Mentah: <strong>${formatRupiah(m.hargaMentah)}</strong>`;
      if (m.hargaMasak > 0) hargaDetail += `<br /><small>Masak: ${formatRupiah(m.hargaMasak)}</small>`;
      if (m.hargaTelur > 0) hargaDetail += `<br /><small>+Telur: ${formatRupiah(m.hargaTelur)}</small>`;
      if (m.hargaEceran > 0) hargaDetail += `<br /><small>Eceran: ${formatRupiah(m.hargaEceran)}/btg</small>`;

      const statusBadge = isExpired
        ? `<span class="badge badge-danger">${esc(m.status)}</span>`
        : stockUnknown
        ? `<span class="badge badge-warning">Belum Diverifikasi</span>`
        : isLow
        ? `<span class="badge badge-warning">Menipis</span>`
        : `<span class="badge badge-success">Aktif</span>`;
      const imageSource = imagePath.replace(/&/g, '&amp;');

      return `
        <tr>
          <td><strong>${m.id}</strong></td>
          <td>
            <img
              class="owner-product-image"
              src="${imageSource}"
              alt="Foto ${esc(m.nama)}"
              loading="lazy"
              onerror="this.onerror=null;this.src='${fallbackImage}'"
            />
          </td>
          <td><strong>${esc(m.nama)}</strong><br /><small style="color:var(--text-muted);">${esc(m.satuan)} (Isi ${m.isi})</small></td>
          <td>${m.kategori}</td>
          <td>
            <strong style="color:${isLow ? 'var(--danger)' : 'inherit'};">
              ${stockUnknown ? 'Belum diverifikasi' : formatOwnerStock(m)}
            </strong>
            <small style="color:var(--text-muted);"> / min ${formatMinimumStock(m)}</small>
          </td>
          <td>${formatRupiah(m.modal)}</td>
          <td>${hargaDetail}</td>
          <td>${statusBadge}</td>
          <td>
            <div class="action-btns">
              <button class="btn btn-primary btn-xs" onclick="openRestockModal('${m.id}')">+ Stok</button>
              <button class="btn btn-outline btn-xs" onclick="openMenuModal('${m.id}')">Edit</button>
              <button class="btn btn-danger btn-xs" onclick="deleteMenuItem('${m.id}')">Hapus</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');
}

// --- FORM TAMBAH / EDIT BARANG ---
function adjustFormFieldsByCategory() {
  const cat = document.getElementById('fKategori').value;
  document.getElementById('cookFields').style.display =
    cat === 'Mie Instan' || cat === 'Minuman & Kopi' ? 'grid' : 'none';
  document.getElementById('eceranField').style.display = cat === 'Rokok' ? 'block' : 'none';

  const isRokok = cat === 'Rokok';
  const isMie = cat === 'Mie Instan';
  const isMinuman = cat === 'Minuman & Kopi';
  const isi = Number(document.getElementById('fIsi').value || 1);
  const satuan = document.getElementById('fSatuan').value.trim() || 'unit';

  const stockInput = document.getElementById('fStok');
  stockInput.step = (isRokok || isMie || isMinuman) ? '1' : '0.1';

  document.getElementById('fStokLabel').textContent =
    isRokok
      ? 'Stok Saat Ini (Batang)'
      : (isMie || isMinuman)
      ? `Stok Saat Ini (${satuan})`
      : 'Stok Saat Ini';

  document.getElementById('fStokHint').textContent = isRokok
    ? `Masukkan jumlah batang fisik. ${isi} batang = 1 bungkus.`
    : (isMie || isMinuman)
    ? `Masukkan jumlah stok ${satuan} dalam bilangan bulat.`
    : `Masukkan jumlah stok dalam satuan ${satuan}.`;

  document.getElementById('fStokMinLabel').textContent =
    isRokok ? 'Batas Stok Minimal (Bungkus)' : 'Batas Stok Minimal';
}

function openMenuModal(itemId = null) {
  const form = document.getElementById('menuForm');
  form.reset();
  document.getElementById('editItemId').value = itemId || '';

  if (itemId) {
    const item = getMenu().find((m) => m.id === itemId);
    if (!item) return;
    document.getElementById('menuModalTitle').textContent = `Edit Barang (${item.id})`;
    document.getElementById('fNama').value = item.nama;
    document.getElementById('fKategori').value = item.kategori;
    document.getElementById('fGambar').value = item.gambar || '';
    document.getElementById('fSatuan').value = item.satuan;
    document.getElementById('fIsi').value = item.isi;
    document.getElementById('fStok').value = getStockInputValue(item);
    document.getElementById('fStokMin').value = item.stokMin;
    document.getElementById('fModal').value = item.modal;
    document.getElementById('fHargaMentah').value = item.hargaMentah;
    document.getElementById('fHargaMasak').value = item.hargaMasak || 0;
    document.getElementById('fHargaTelur').value = item.hargaTelur || 0;
    document.getElementById('fHargaEceran').value = item.hargaEceran || 0;
    document.getElementById('fStatus').value = item.status;
  } else {
    document.getElementById('menuModalTitle').textContent = 'Tambah Barang Baru';
  }

  adjustFormFieldsByCategory();
  document.getElementById('menuFormModal').classList.add('active');
}

document.getElementById('menuForm').addEventListener('submit', function (e) {
  e.preventDefault();
  const editId = document.getElementById('editItemId').value;
  const kategori = document.getElementById('fKategori').value;
  const hargaMasak = Number(document.getElementById('fHargaMasak').value || 0);
  const gambar = document.getElementById('fGambar').value.trim();
  const stockRaw = document.getElementById('fStok').value.trim();

  const stockInputValue = Number(stockRaw);
  const isiValue = Number(document.getElementById('fIsi').value || 1);

  if (
    stockRaw === '' ||
    !Number.isFinite(stockInputValue) ||
    stockInputValue < 0 ||
    (kategori === 'Rokok' &&
      (!Number.isInteger(stockInputValue) ||
       !Number.isInteger(isiValue) ||
       isiValue < 1))
  ) {
    showToast(
      kategori === 'Rokok'
        ? 'Masukkan stok rokok dalam jumlah batang bulat.'
        : 'Masukkan stok fisik aktual yang sudah diverifikasi.'
    );
    return;
  }

  // Konversi jumlah batang menjadi ekuivalen bungkus.
  const storedStock = kategori === 'Rokok'
    ? stockInputValue / isiValue
    : stockInputValue;

  if (
    (kategori === 'Mie Instan' || kategori === 'Minuman & Kopi') &&
    !Number.isInteger(stockInputValue)
  ) {
    showToast(
      kategori === 'Mie Instan'
        ? 'Stok mie harus berupa bilangan bulat.'
        : 'Stok minuman harus berupa bilangan bulat (sachet).'
    );
    return;
  }

  if (gambar && !isValidMenuImagePath(gambar)) {
    showToast('Gunakan path lokal images/menu/nama-gambar.jpg atau URL gambar HTTPS yang valid.');
    return;
  }

  const payload = {
    nama: document.getElementById('fNama').value.trim(),
    kategori,
    gambar,
    satuan: document.getElementById('fSatuan').value.trim(),
    isi: isiValue,
    stok: Number(storedStock.toFixed(6)),
    stokMin: Number(document.getElementById('fStokMin').value || 0),
    modal: Number(document.getElementById('fModal').value || 0),
    modalEceran: 0,
    hargaMentah: Number(document.getElementById('fHargaMentah').value || 0),
    hargaMasak: kategori === 'Mie Instan' || kategori === 'Minuman & Kopi' ? hargaMasak : 0,
    hargaTelur: kategori === 'Mie Instan' ? Number(document.getElementById('fHargaTelur').value || 0) : 0,
    hargaEceran: kategori === 'Rokok' ? Number(document.getElementById('fHargaEceran').value || 0) : 0,
    bisaMasak: (kategori === 'Mie Instan' || kategori === 'Minuman & Kopi') && hargaMasak > 0,
    status: document.getElementById('fStatus').value
  };

  const menuList = getMenu();
  if (editId) {
    const idx = menuList.findIndex((m) => m.id === editId);
    if (idx > -1) {
      menuList[idx] = { ...menuList[idx], ...payload };
      showToast(`Data ${payload.nama} diperbarui!`);
    }
  } else {
    const prefixMap = {
      'Mie Instan': 'MMK',
      'Minuman & Kopi': 'MMK',
      Rokok: 'RKK',
      Kelontongan: 'KLT',
      Obat: 'OBT'
    };
    const newId = `${prefixMap[kategori] || 'BRG'}-${String(menuList.length + 1).padStart(3, '0')}`;
    menuList.unshift({ id: newId, ...payload });
    showToast(`Barang baru ${payload.nama} ditambahkan!`);
  }

  saveMenu(menuList);
  closeOwnerModal('menuFormModal');
  refreshOwnerDashboard();
});

// --- RESTOK CEPAT & HAPUS ---
function openRestockModal(itemId) {
  const item = getMenu().find((m) => m.id === itemId);
  if (!item) return;
  if (item.stok == null || !Number.isFinite(Number(item.stok))) {
    showToast('Stok belum diverifikasi. Gunakan Edit untuk mengisi stok fisik aktual.');
    return;
  }
  document.getElementById('restockItemId').value = item.id;
  document.getElementById('restockTitle').textContent = `Restok: ${item.nama}`;
  const restockUnit = item.satuan || 'unit';
  const amountInput = document.getElementById('restockAmount');
  amountInput.value = '1';
  amountInput.min = '1';
  amountInput.step = '1';

  const amountLabel = document.getElementById('restockAmountLabel');
  if (amountLabel) {
    amountLabel.textContent = `Jumlah ${restockUnit} masuk`;
  }

  const unitHint = document.getElementById('restockUnitHint');
  if (unitHint) {
    unitHint.textContent =
      item.kategori === 'Rokok' && Number(item.isi) > 0
        ? `1 ${restockUnit} berisi ${item.isi} batang. Stok dicatat dalam ${restockUnit}.`
        : `Stok dicatat dalam satuan ${restockUnit}.`;
  }
  document.getElementById('restockModal').classList.add('active');
}

function confirmRestock() {
  const id = document.getElementById('restockItemId').value;
  const addQty = Number(document.getElementById('restockAmount').value || 0);
  if (!Number.isFinite(addQty) || addQty <= 0) {
    showToast('Masukkan jumlah stok yang valid.');
    return;
  }

  const menuList = getMenu();
  const target = menuList.find((m) => m.id === id);
  if (!target || target.stok == null || !Number.isFinite(Number(target.stok))) {
    showToast('Stok awal belum diverifikasi. Isi stok aktual melalui Edit barang.');
    return;
  }
  if (
    (
      target.kategori === 'Rokok' ||
      target.kategori === 'Mie Instan' ||
      target.kategori === 'Minuman & Kopi'
    ) &&
    !Number.isInteger(addQty)
  ) {
    showToast(
      target.kategori === 'Rokok'
        ? 'Jumlah restok rokok harus berupa bungkus utuh.'
        : target.kategori === 'Mie Instan'
        ? 'Jumlah restok mie harus berupa bilangan bulat.'
        : 'Jumlah restok minuman harus berupa sachet utuh.'
    );
    return;
  }

  if (target) {
    target.stok = Number((Number(target.stok) + addQty).toFixed(2));
    if (target.stok > 0 && target.status !== 'Aktif') target.status = 'Aktif';
    saveMenu(menuList);
    showToast(`Stok ${target.nama} bertambah +${addQty} ${target.satuan || 'unit'}!`);
  }

  closeOwnerModal('restockModal');
  refreshOwnerDashboard();
}

function deleteMenuItem(itemId) {
  const menuList = getMenu();
  const target = menuList.find((m) => m.id === itemId);
  if (!target) return;

  if (!confirm(`Yakin ingin menghapus "${target.nama}" dari katalog?`)) return;

  const updated = menuList.filter((m) => m.id !== itemId);
  saveMenu(updated);
  refreshOwnerDashboard();
  showToast(`${target.nama} dihapus.`);
}

// --- LAPORAN PENJUALAN & EXPORT CSV ---
function renderSalesReport() {
  const tbody = document.getElementById('ownerReportBody');
  const orders = getOrders();
  const menuList = getMenu();

  if (orders.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding:1.5rem; color:var(--text-muted);">Belum ada transaksi penjualan tercatat.</td></tr>`;
    return;
  }

  tbody.innerHTML = orders
    .map((o) => {
      let orderModal = 0;
      o.items.forEach((i) => {
        const ref = menuList.find((m) => m.id === i.itemId);
        orderModal += (ref ? ref.modal * i.pengurangStok : 0) * i.qty;
      });
      const profit = Math.max(0, o.total - orderModal);
      const detailText = o.items.map((i) => `${i.qty}x ${esc(i.nama)} (${esc(i.varian)})`).join(', ');

      return `
        <tr>
          <td><strong>${o.id}</strong></td>
          <td>${o.tanggal} ${o.waktu}</td>
          <td>${o.meja}</td>
          <td>${detailText}</td>
          <td>${o.metodeBayar}</td>
          <td><strong>${formatRupiah(o.total)}</strong></td>
          <td style="color:var(--success); font-weight:700;">+${formatRupiah(profit)}</td>
        </tr>
      `;
    })
    .join('');
}

function exportSalesCSV() {
  const orders = getOrders();
  if (orders.length === 0) {
    showToast('Belum ada data transaksi untuk diexport!');
    return;
  }

  const rows = [['No Order', 'Tanggal', 'Waktu', 'Layanan', 'Metode Bayar', 'Total Omzet', 'Status Dapur']];
  orders.forEach((o) => {
    rows.push([o.id, o.tanggal, o.waktu, o.meja, o.metodeBayar, o.total, o.statusDapur]);
  });

  const cell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const blob = new Blob(['\ufeff' + rows.map((r) => r.map(cell).join(',')).join('\r\n')], {
    type: 'text/csv;charset=utf-8'
  });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.setAttribute('download', `Laporan_Warkop_Tri_Sekawan_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  showToast('Laporan CSV berhasil diunduh!');
}

function handleResetDemo() {
  if (!confirm('Reset seluruh stok, transaksi, dan meja kembali ke kondisi awal demo?')) return;
  resetAllData();
  refreshOwnerDashboard();
  showToast('Seluruh data berhasil direset ke kondisi awal!');
}

// --- INISIALISASI HALAMAN OWNER ---
appReady
  .then(() => refreshOwnerDashboard())
  .catch((error) => {
    console.error('Gagal memuat dashboard owner:', error);
    showToast('Gagal memuat data aplikasi.');
  });