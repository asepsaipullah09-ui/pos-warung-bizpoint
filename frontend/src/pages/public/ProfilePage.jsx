import { Link } from 'react-router';
import PublicLayout from '../../components/layout/PublicLayout';

const facts = [
  {
    label: 'Nama Usaha',
    value: 'WARMINDO Tri Sekawan',
  },
  {
    label: 'Lokasi',
    value: 'Foodcourt Bizpoint, Cikupa, Kabupaten Tangerang',
  },
  {
    label: 'Jenis Usaha',
    value: 'Warung makan Indomie dan minuman',
  },
  {
    label: 'Aplikasi Pendukung',
    value: 'POS Warung BizPoint',
  },
];

const gallery = [
  {
    image: 'bizpoint-exterior.png',
    alt: 'Gedung Bizpoint',
    caption: 'Area Bizpoint',
  },
  {
    image: 'warmindo-storefront.png',
    alt: 'Tampak depan WARMINDO Tri Sekawan',
    caption: 'Tampak depan kios',
  },
  {
    image: 'warmindo-product-display.png',
    alt: 'Persediaan produk di warung',
    caption: 'Persediaan produk',
  },
  {
    image: 'warmindo-counter.png',
    alt: 'Area konter warung',
    caption: 'Area pelayanan',
  },
];

const purposes = [
  {
    title: '01 · Pencatatan transaksi',
    description:
      'Checkout dicatat sebagai riwayat agar omzet dapat ditinjau dari transaksi yang masuk ke sistem.',
  },
  {
    title: '02 · Pengelolaan stok',
    description:
      'Owner memperbarui stok berdasarkan hitungan fisik, lalu transaksi mengurangi stok sesuai satuan produk.',
  },
  {
    title: '03 · Alur pesanan',
    description:
      'Pesanan yang perlu dimasak atau diseduh diteruskan ke antrean Dapur/Barista.',
  },
];

export default function ProfilePage() {
  return (
    <PublicLayout>
      <main className="profile-main">
        <section className="profile-hero">
          <span className="eyebrow">PROFIL USAHA</span>
          <h1>WARMINDO Tri Sekawan</h1>
          <p>
            Warung makan Indomie dan minuman yang beroperasi di area Foodcourt
            Bizpoint, Cikupa, Kabupaten Tangerang.
          </p>

          <div className="profile-location">
            <span aria-hidden="true">⌖</span>
            Foodcourt Bizpoint, Cikupa, Kabupaten Tangerang, Banten
          </div>
        </section>

        <section className="profile-layout">
          <article className="profile-story">
            <span className="eyebrow">TENTANG USAHA</span>
            <h2>Aktivitas warung menjadi dasar perancangan POS</h2>

            <p>
              WARMINDO Tri Sekawan merupakan usaha warung makan yang
              menyediakan mie instan, minuman sachet, kopi, dan aneka barang
              warung. Dokumentasi lapangan memperlihatkan area kios, etalase,
              persediaan produk, dan lingkungan foodcourt tempat usaha berada.
            </p>

            <p>
              Sebelum sistem POS dikembangkan, pencatatan yang tersedia
              berfokus pada data barang secara berkala setiap bulan,
              sedangkan penjualan belum direkam satu per satu sebagai riwayat
              transaksi digital. Kondisi ini menjadi dasar kebutuhan aplikasi
              untuk mulai menyimpan transaksi, membantu pembaruan stok, dan
              menyediakan laporan dari data yang benar-benar tercatat sejak
              sistem digunakan.
            </p>

            <p>
              POS Warung BizPoint dibuat untuk kebutuhan project Praktikum
              Desain Web. Data penjualan sebelum sistem digunakan tidak
              direkayasa menjadi transaksi historis. Aplikasi menggunakan
              katalog awal berbasis JSON serta penyimpanan sementara pada
              browser.
            </p>
          </article>

          <aside className="profile-facts">
            {facts.map((fact) => (
              <div className="fact-card" key={fact.label}>
                <span>{fact.label}</span>
                <strong>{fact.value}</strong>
              </div>
            ))}
          </aside>
        </section>

        <section className="profile-gallery">
          <div className="section-intro">
            <span className="eyebrow">DOKUMENTASI LAPANGAN</span>
            <h2>Lingkungan dan area usaha</h2>
            <p>
              Foto dokumentasi yang disertakan sebagai pendukung pemilihan
              studi kasus.
            </p>
          </div>

          <div className="gallery-grid">
            {gallery.map((photo) => (
              <figure key={photo.image}>
                <img
                  src={`/images/lapangan/${photo.image}`}
                  alt={photo.alt}
                  loading="lazy"
                />
                <figcaption>{photo.caption}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section className="profile-system">
          <span className="eyebrow">TUJUAN POS WARUNG BIZPOINT</span>
          <h2>Mendukung aktivitas operasional</h2>

          <div className="purpose-grid">
            {purposes.map((purpose) => (
              <div key={purpose.title}>
                <strong>{purpose.title}</strong>
                <p>{purpose.description}</p>
              </div>
            ))}
          </div>

          <Link className="btn btn-primary" to="/login">
            Masuk ke Sistem POS
          </Link>
        </section>
      </main>
    </PublicLayout>
  );
}
