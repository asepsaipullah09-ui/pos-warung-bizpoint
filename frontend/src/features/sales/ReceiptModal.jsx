import { formatRupiah } from '../../services/storageService';

export default function ReceiptModal({ order, onClose }) {
  if (!order) return null;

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
        aria-labelledby="receiptModalTitle"
      >
        <div className="modal-header">
          <h3 id="receiptModalTitle">Struk Pembayaran</h3>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Tutup struk"
          >
            &times;
          </button>
        </div>

        <div className="receipt-paper">
          <div className="receipt-center">
            <strong>WARMINDO Tri Sekawan</strong>
            <br />
            Warkop &amp; Foodcourt
          </div>

          <div className="receipt-line" />

          <div>No Order : {order.id}</div>
          <div>Waktu : {order.tanggal} {order.waktu}</div>
          <div>Layanan : {order.meja}</div>
          <div>Kasir : {order.kasir}</div>

          <div className="receipt-line" />

          {(order.items || []).map((item, index) => (
            <div key={`${item.itemId}-${index}`}>
              <div>
                {item.nama} ({item.varian})
              </div>

              <div className="receipt-row">
                <span>
                  {item.qty} x {formatRupiah(item.harga)}
                </span>
                <span>{formatRupiah(item.qty * item.harga)}</span>
              </div>

              {item.catatan && (
                <div>Catatan: {item.catatan}</div>
              )}
            </div>
          ))}

          <div className="receipt-line" />

          <div className="receipt-row">
            <strong>TOTAL</strong>
            <strong>{formatRupiah(order.total)}</strong>
          </div>

          <div className="receipt-row">
            <span>Bayar ({order.metodeBayar})</span>
            <span>{formatRupiah(order.bayar)}</span>
          </div>

          <div className="receipt-row">
            <span>Kembali</span>
            <span>{formatRupiah(order.kembalian)}</span>
          </div>

          <div className="receipt-line" />

          <div className="receipt-center">
            Terima kasih atas kunjungan Anda!
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
          <button
            type="button"
            className="btn btn-outline"
            style={{ flex: 1 }}
            onClick={() => window.print()}
          >
            Cetak Struk
          </button>

          <button
            type="button"
            className="btn btn-primary"
            style={{ flex: 1 }}
            onClick={onClose}
          >
            Selesai
          </button>
        </div>
      </section>
    </div>
  );
}
