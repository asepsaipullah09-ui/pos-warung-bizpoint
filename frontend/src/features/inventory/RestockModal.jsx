import { useState } from 'react';

export default function RestockModal({ item, onClose, onSave }) {
  const [quantity, setQuantity] = useState('');
  const [error, setError] = useState('');

  const isRokok = item.kategori === 'Rokok';
  const requiresInteger =
    isRokok ||
    item.kategori === 'Mie Instan' ||
    item.kategori === 'Minuman & Kopi';

  const unit = isRokok
    ? 'bungkus'
    : item.satuan || 'unit';

  const currentStock = Number(item.stok);
  const isi = Math.max(1, Number(item.isi) || 1);

  function handleSubmit(event) {
    event.preventDefault();

    const amount = Number(quantity);

    if (!Number.isFinite(amount) || amount <= 0) {
      setError('Jumlah restok harus lebih dari 0.');
      return;
    }

    if (requiresInteger && !Number.isInteger(amount)) {
      setError('Jumlah restok harus berupa bilangan bulat.');
      return;
    }

    onSave(amount);
  }

  return (
    <div
      className="modal-overlay active"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="modal-box"
        style={{ maxWidth: '460px' }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="restockModalTitle"
      >
        <div className="modal-header">
          <h3 id="restockModalTitle">Tambah Stok Barang</h3>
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
          <div className="form-group">
            <label>Barang</label>
            <input
              className="form-control"
              value={`${item.nama} (${item.id})`}
              readOnly
            />
          </div>

          <div className="form-group">
            <label>Stok Saat Ini</label>
            <input
              className="form-control"
              value={
                isRokok
                  ? `${currentStock} bungkus (${currentStock * isi} batang)`
                  : `${currentStock} ${unit}`
              }
              readOnly
            />
          </div>

          <div className="form-group">
            <label htmlFor="restockQuantity">
              Jumlah Stok Tambahan ({unit})
            </label>

            <input
              id="restockQuantity"
              type="number"
              className="form-control"
              min={requiresInteger ? '1' : '0.1'}
              step={requiresInteger ? '1' : '0.1'}
              value={quantity}
              onChange={(event) => {
                setQuantity(event.target.value);
                setError('');
              }}
              placeholder={`Masukkan jumlah ${unit}`}
              required
              autoFocus
            />

            {isRokok && (
              <small>
                Satu bungkus berisi {isi} batang. Restok dihitung per bungkus.
              </small>
            )}
          </div>

          {error && (
            <div className="error-alert show" role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%' }}
          >
            Simpan Stok
          </button>
        </form>
      </section>
    </div>
  );
}
