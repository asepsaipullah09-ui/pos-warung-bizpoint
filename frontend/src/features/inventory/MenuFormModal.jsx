import { useState } from 'react';
import { isValidMenuImagePath } from '../../services/storageService';

const INITIAL_FORM = {
  nama: '',
  kategori: 'Mie Instan',
  gambar: '',
  satuan: 'Pcs',
  isi: '1',
  stok: '',
  stokMin: '0',
  modal: '0',
  hargaMentah: '0',
  hargaMasak: '0',
  hargaTelur: '0',
  hargaEceran: '0',
  status: 'Aktif',
};

function createFormData(item) {
  if (!item) return { ...INITIAL_FORM };

  const isi = Math.max(1, Number(item.isi) || 1);

  return {
    nama: item.nama || '',
    kategori: item.kategori || 'Mie Instan',
    gambar: item.gambar || '',
    satuan: item.satuan || 'Pcs',
    isi: String(isi),
    stok:
      item.stok == null
        ? ''
        : String(
            item.kategori === 'Rokok'
              ? Number(item.stok) * isi
              : item.stok
          ),
    stokMin: String(item.stokMin ?? 0),
    modal: String(item.modal ?? 0),
    hargaMentah: String(item.hargaMentah ?? 0),
    hargaMasak: String(item.hargaMasak ?? 0),
    hargaTelur: String(item.hargaTelur ?? 0),
    hargaEceran: String(item.hargaEceran ?? 0),
    status: item.status || 'Aktif',
  };
}

const CATEGORIES = [
  'Mie Instan',
  'Minuman & Kopi',
  'Rokok',
  'Kelontongan',
  'Obat',
];

export default function MenuFormModal({ item, onClose, onSave }) {
  const [form, setForm] = useState(() => createFormData(item));
  const [error, setError] = useState('');

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setError('');
  }

  const isRokok = form.kategori === 'Rokok';
  const isMie = form.kategori === 'Mie Instan';
  const isMinuman = form.kategori === 'Minuman & Kopi';
  const hasCookFields = isMie || isMinuman;

  function handleSubmit(event) {
    event.preventDefault();

    const stock = Number(form.stok);
    const isi = Number(form.isi);

    if (
      form.stok.trim() === '' ||
      !Number.isFinite(stock) ||
      stock < 0
    ) {
      setError('Masukkan stok fisik aktual yang sudah diverifikasi.');
      return;
    }

    if (!Number.isInteger(isi) || isi < 1) {
      setError('Isi per pack/slop harus berupa bilangan bulat minimal 1.');
      return;
    }

    if (isRokok && !Number.isInteger(stock)) {
      setError('Masukkan stok rokok dalam jumlah batang bulat.');
      return;
    }

    if ((isMie || isMinuman) && !Number.isInteger(stock)) {
      setError(
        isMie
          ? 'Stok mie harus berupa bilangan bulat.'
          : 'Stok minuman harus berupa bilangan sachet bulat.'
      );
      return;
    }

    if (
      form.gambar.trim() &&
      !isValidMenuImagePath(form.gambar.trim())
    ) {
      setError(
        'Gunakan path images/menu/nama-gambar.jpg atau URL gambar HTTPS yang valid.'
      );
      return;
    }

    const hargaMasak = Number(form.hargaMasak || 0);

    const payload = {
      ...(item?.id ? { id: item.id } : {}),
      nama: form.nama.trim(),
      kategori: form.kategori,
      gambar: form.gambar.trim(),
      satuan: form.satuan.trim(),
      isi,
      stok: Number((isRokok ? stock / isi : stock).toFixed(6)),
      stokMin: Number(form.stokMin || 0),
      modal: Number(form.modal || 0),
      modalEceran: 0,
      hargaMentah: Number(form.hargaMentah || 0),
      hargaMasak: hasCookFields ? hargaMasak : 0,
      hargaTelur: isMie ? Number(form.hargaTelur || 0) : 0,
      hargaEceran: isRokok ? Number(form.hargaEceran || 0) : 0,
      bisaMasak: hasCookFields && hargaMasak > 0,
      status: form.status,
    };

    onSave(payload);
  }

  const stockLabel = isRokok
    ? 'Stok Saat Ini (Batang)'
    : isMie || isMinuman
      ? `Stok Saat Ini (${form.satuan || 'unit'})`
      : 'Stok Saat Ini';

  const stockHint = isRokok
    ? `Masukkan jumlah batang fisik. ${form.isi || 1} batang = 1 bungkus.`
    : isMie || isMinuman
      ? `Masukkan jumlah stok ${form.satuan || 'unit'} dalam bilangan bulat.`
      : `Masukkan jumlah stok dalam satuan ${form.satuan || 'unit'}.`;

  return (
    <div
      className="modal-overlay active"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="modal-box"
        style={{ maxWidth: '560px', maxHeight: '90vh', overflowY: 'auto' }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="menuModalTitle"
      >
        <div className="modal-header">
          <h3 id="menuModalTitle">
            {item ? `Edit Barang (${item.id})` : 'Tambah Barang Baru'}
          </h3>

          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Tutup form"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="menuNama">Nama Barang</label>
              <input
                id="menuNama"
                className="form-control"
                value={form.nama}
                onChange={(event) => updateField('nama', event.target.value)}
                placeholder="Contoh: Indomie Aceh"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="menuKategori">Kategori</label>
              <select
                id="menuKategori"
                className="form-control"
                value={form.kategori}
                onChange={(event) => {
                  const kategori = event.target.value;
                  updateField('kategori', kategori);

                  if (kategori === 'Rokok') {
                    updateField('satuan', 'Bungkus');
                  }
                }}
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="menuGambar">Gambar Produk (Opsional)</label>
            <input
              id="menuGambar"
              className="form-control"
              value={form.gambar}
              onChange={(event) => updateField('gambar', event.target.value)}
              placeholder="images/menu/nama-gambar.jpg atau URL HTTPS"
            />
            <small>
              Gunakan gambar lokal dalam folder images/menu atau URL gambar
              HTTPS langsung.
            </small>
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="menuSatuan">Satuan Jual</label>
              <input
                id="menuSatuan"
                className="form-control"
                value={form.satuan}
                onChange={(event) => updateField('satuan', event.target.value)}
                placeholder="Pcs / Bungkus / Sachet"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="menuIsi">Isi per Pack/Slop</label>
              <input
                id="menuIsi"
                type="number"
                min="1"
                step="1"
                className="form-control"
                value={form.isi}
                onChange={(event) => updateField('isi', event.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="menuStok">{stockLabel}</label>
              <input
                id="menuStok"
                type="number"
                min="0"
                step={isRokok || isMie || isMinuman ? '1' : '0.1'}
                className="form-control"
                value={form.stok}
                onChange={(event) => updateField('stok', event.target.value)}
                required
              />
              <small>{stockHint}</small>
            </div>

            <div className="form-group">
              <label htmlFor="menuStokMin">
                {isRokok
                  ? 'Batas Stok Minimal (Bungkus)'
                  : 'Batas Stok Minimal'}
              </label>
              <input
                id="menuStokMin"
                type="number"
                min="0"
                step="0.1"
                className="form-control"
                value={form.stokMin}
                onChange={(event) =>
                  updateField('stokMin', event.target.value)
                }
                required
              />
            </div>
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="menuModal">Harga Modal (Rp)</label>
              <input
                id="menuModal"
                type="number"
                min="0"
                className="form-control"
                value={form.modal}
                onChange={(event) => updateField('modal', event.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="menuHargaMentah">
                Harga Jual Utama / Mentah (Rp)
              </label>
              <input
                id="menuHargaMentah"
                type="number"
                min="0"
                className="form-control"
                value={form.hargaMentah}
                onChange={(event) =>
                  updateField('hargaMentah', event.target.value)
                }
                required
              />
            </div>
          </div>

          {hasCookFields && (
            <div className="form-row-2">
              <div className="form-group">
                <label htmlFor="menuHargaMasak">Harga Masak / Seduh (Rp)</label>
                <input
                  id="menuHargaMasak"
                  type="number"
                  min="0"
                  className="form-control"
                  value={form.hargaMasak}
                  onChange={(event) =>
                    updateField('hargaMasak', event.target.value)
                  }
                />
              </div>

              {isMie && (
                <div className="form-group">
                  <label htmlFor="menuHargaTelur">Harga Masak + Telur (Rp)</label>
                  <input
                    id="menuHargaTelur"
                    type="number"
                    min="0"
                    className="form-control"
                    value={form.hargaTelur}
                    onChange={(event) =>
                      updateField('hargaTelur', event.target.value)
                    }
                  />
                </div>
              )}
            </div>
          )}

          {isRokok && (
            <div className="form-group">
              <label htmlFor="menuHargaEceran">
                Harga Eceran Per Batang (Rp)
              </label>
              <input
                id="menuHargaEceran"
                type="number"
                min="0"
                className="form-control"
                value={form.hargaEceran}
                onChange={(event) =>
                  updateField('hargaEceran', event.target.value)
                }
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="menuStatus">Status Ketersediaan</label>
            <select
              id="menuStatus"
              className="form-control"
              value={form.status}
              onChange={(event) => updateField('status', event.target.value)}
            >
              <option value="Aktif">Aktif (Tersedia di Kasir)</option>
              <option value="Tidak Dijual">Tidak Dijual</option>
              <option value="Expired / Tidak Tersedia">
                Expired / Tidak Tersedia
              </option>
            </select>
          </div>

          {error && (
            <div className="error-alert show" role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '0.4rem' }}
          >
            Simpan Data Barang
          </button>
        </form>
      </section>
    </div>
  );
}
