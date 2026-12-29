import { useState } from 'react';
import { formatRupiah } from '../../services/storageService';

export default function VariantModal({ item, onClose, onConfirm }) {
  const isi = Math.max(1, Number(item.isi) || 1);

  const variants = item.kategori === 'Mie Instan'
    ? [
        {
          value: 'Masak Biasa',
          label: 'Masak Biasa (Dapur)',
          price: Number(item.hargaMasak || 0),
          cook: true,
        },
        ...(Number(item.hargaTelur) > 0
          ? [{
              value: 'Masak + Telur',
              label: 'Masak + Telur (Dapur)',
              price: Number(item.hargaTelur),
              cook: true,
            }]
          : []),
        {
          value: 'Mentah (Bawa Pulang)',
          label: 'Mentah (Bawa Pulang)',
          price: Number(item.hargaMentah || 0),
          cook: false,
        },
        {
          value: 'Lain-lain',
          label: 'Lain-lain (Harga dan komposisi sendiri)',
          price: 0,
          cook: true,
          custom: true,
        },
      ]
    : item.kategori === 'Minuman & Kopi'
      ? [
          {
            value: 'Seduh Panas / Es',
            label: 'Seduh Gelas (Dapur)',
            price: Number(item.hargaMasak || 0),
            cook: true,
          },
          {
            value: 'Sachet Mentah',
            label: 'Sachet Mentah',
            price: Number(item.hargaMentah || 0),
            cook: false,
          },
        ]
      : item.kategori === 'Rokok'
        ? [
            {
              value: `1 Bungkus (${isi} btg)`,
              label: `Per Bungkus (${isi} batang)`,
              price: Number(item.hargaMentah || 0),
              cook: false,
              stock: 1,
            },
            ...(Number(item.hargaEceran) > 0
              ? [{
                  value: 'Eceran 1 Batang',
                  label: 'Eceran Per Batang',
                  price: Number(item.hargaEceran),
                  cook: false,
                  stock: 1 / isi,
                }]
              : []),
          ]
        : [];

  const [selectedValue, setSelectedValue] = useState(
    variants[0]?.value || ''
  );
  const [note, setNote] = useState('');
  const [customPrice, setCustomPrice] = useState('');
  const [customMieQty, setCustomMieQty] = useState('1');
  const [error, setError] = useState('');

  const selectedVariant = variants.find(
    (variant) => variant.value === selectedValue
  );

  const isCustom = Boolean(selectedVariant?.custom);
  const showNote = item.kategori !== 'Rokok';

  function handleSubmit(event) {
    event.preventDefault();

    if (!selectedVariant) {
      setError('Pilih varian produk terlebih dahulu.');
      return;
    }

    let harga = selectedVariant.price;
    let pengurangStok = selectedVariant.stock ?? 1;
    let varian = selectedVariant.value;

    if (isCustom) {
      harga = Number(customPrice);

      const jumlahMie = Number(customMieQty);

      if (
        !Number.isFinite(harga) ||
        harga <= 0 ||
        !Number.isInteger(harga)
      ) {
        setError('Masukkan harga jual berupa bilangan bulat lebih dari 0.');
        return;
      }

      if (!Number.isInteger(jumlahMie) || jumlahMie < 1) {
        setError('Jumlah mie harus bilangan bulat minimal 1.');
        return;
      }

      if (!note.trim()) {
        setError('Masukkan catatan komposisi untuk Dapur.');
        return;
      }

      pengurangStok = jumlahMie;
      varian = `Lain-lain (${jumlahMie} mie)`;
    }

    onConfirm({
      itemId: item.id,
      nama: item.nama,
      kategori: item.kategori,
      varian,
      harga,
      perluMasak: selectedVariant.cook,
      pengurangStok,
      catatan: selectedVariant.cook ? note.trim() : '',
    });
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
        role="dialog"
        aria-modal="true"
        aria-labelledby="variantModalTitle"
      >
        <div className="modal-header">
          <h3 id="variantModalTitle">{item.nama}</h3>

          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Tutup modal"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="variant-options">
            {variants.map((variant) => (
              <label className="variant-radio" key={variant.value}>
                <span>
                  <input
                    type="radio"
                    name="varianOpt"
                    value={variant.value}
                    checked={selectedValue === variant.value}
                    onChange={() => {
                      setSelectedValue(variant.value);
                      setError('');
                    }}
                  />
                  {variant.label}
                </span>

                <strong>
                  {variant.custom
                    ? 'Harga manual'
                    : formatRupiah(variant.price)}
                </strong>
              </label>
            ))}
          </div>

          {isCustom && (
            <div className="form-group">
              <div className="form-row-2">
                <div className="form-group">
                  <label htmlFor="customVariantPrice">
                    Harga Jual (Rp)
                  </label>
                  <input
                    id="customVariantPrice"
                    type="number"
                    className="form-control"
                    min="1"
                    step="1"
                    value={customPrice}
                    onChange={(event) => {
                      setCustomPrice(event.target.value);
                      setError('');
                    }}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="customMieQty">
                    Jumlah Mie (bungkus)
                  </label>
                  <input
                    id="customMieQty"
                    type="number"
                    className="form-control"
                    min="1"
                    step="1"
                    value={customMieQty}
                    onChange={(event) => {
                      setCustomMieQty(event.target.value);
                      setError('');
                    }}
                    required
                  />
                </div>
              </div>

              <small>Harga dan jumlah mie disesuaikan dengan pesanan.</small>
            </div>
          )}

          {showNote && (
            <div className="form-group">
              <label htmlFor="variantNote">
                {isCustom
                  ? 'Catatan Komposisi untuk Dapur (Wajib)'
                  : 'Catatan untuk Dapur (Opsional)'}
              </label>

              <input
                id="variantNote"
                type="text"
                className="form-control"
                value={note}
                onChange={(event) => {
                  setNote(event.target.value);
                  setError('');
                }}
                placeholder="Contoh: Mie 2 + telur 1"
              />
            </div>
          )}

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
            Tambahkan ke Keranjang
          </button>
        </form>
      </section>
    </div>
  );
}
