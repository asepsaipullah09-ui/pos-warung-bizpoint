import { Link } from 'react-router';

import PublicLayout from '../../components/layout/PublicLayout';
import '../../styles/legacy/informasi.css';

const faqs = [
  {
    question: 'Bagaimana cara masuk ke sistem?',
    content: (
      <>
        <p>
          Gunakan akun simulasi berikut. Semua akun memakai password
          <strong> 123</strong>.
        </p>
        <ul>
          <li>Owner: owner / 123</li>
          <li>Kasir: kasir / 123</li>
          <li>Dapur: dapur / 123</li>
        </ul>
      </>
    ),
  },
  {
    question: 'Apa perbedaan akses setiap peran?',
    content: (
      <ul>
        <li><strong>Owner:</strong> katalog, harga, stok, dan laporan.</li>
        <li><strong>Kasir:</strong> produk, varian, pembayaran, dan riwayat.</li>
        <li><strong>Dapur/Barista:</strong> antrean masak/seduh dan status pesanan.</li>
      </ul>
    ),
  },
  {
    question: 'Mengapa ada produk yang belum bisa dijual?',
    content: (
      <p>
        Stok yang belum diverifikasi harus dihitung secara fisik dan
        dimasukkan oleh Owner terlebih dahulu.
      </p>
    ),
  },
  {
    question: 'Bagaimana status pesanan di Dapur?',
    content: (
      <p>
        Status pesanan berjalan dari <strong>Menunggu</strong>,
        <strong> Dimasak</strong>, hingga <strong>Selesai</strong>.
      </p>
    ),
  },
  {
    question: 'Apakah pembayaran QRIS terhubung otomatis?',
    content: (
      <p>
        Belum. Petugas harus memastikan pembayaran berhasil secara manual.
      </p>
    ),
  },
  {
    question: 'Di mana data transaksi disimpan?',
    content: (
      <p>
        Data tersimpan di <strong>localStorage</strong> pada browser dan
        origin yang sama, bukan tersinkronisasi otomatis ke perangkat lain.
      </p>
    ),
  },
  {
    question: 'Apakah laporan memuat penjualan sebelum POS digunakan?',
    content: (
      <p>
        Tidak. Laporan hanya berasal dari transaksi yang benar-benar
        dicatat setelah POS digunakan.
      </p>
    ),
  },
];

export default function HelpPage() {
  return (
    <PublicLayout>
      <main className="info-main">
        <section className="info-hero">
          <span className="eyebrow">PUSAT BANTUAN</span>
          <h1>Panduan penggunaan POS</h1>
          <p>
            Jawaban tentang akun demo, stok, transaksi, antrean Dapur,
            dan penyimpanan data.
          </p>
        </section>

        <section className="faq-list" aria-label="Pertanyaan umum">
          {faqs.map((faq) => (
            <details className="faq-item" key={faq.question}>
              <summary>{faq.question}</summary>
              {faq.content}
            </details>
          ))}
        </section>

        <aside className="info-note">
          Aplikasi ini merupakan simulasi praktikum. Akun demo bukan
          sistem keamanan untuk penggunaan produksi.
        </aside>

        <div className="info-actions">
          <Link className="btn btn-primary" to="/login">
            Masuk ke Sistem POS
          </Link>
          <Link className="btn btn-outline" to="/kontak">
            Informasi Kontak
          </Link>
        </div>
      </main>
    </PublicLayout>
  );
}
