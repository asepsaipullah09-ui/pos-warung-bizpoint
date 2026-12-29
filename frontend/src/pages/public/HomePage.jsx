import { Link } from 'react-router';
import PublicLayout from '../../components/layout/PublicLayout';

const categories = [
  {
    title: 'Mie Instan',
    description:
      'Produk mie dengan pilihan penjualan mentah atau disiapkan oleh dapur sesuai varian.',
  },
  {
    title: 'Minuman & Kopi',
    description:
      'Produk sachet yang dapat dijual langsung atau disajikan seduh.',
  },
  {
    title: 'Barang Warung',
    description:
      'Rokok, kelontongan, obat, dan produk lain yang dikelola melalui katalog.',
  },
];

const roles = [
  {
    name: 'OWNER',
    title: 'Kelola barang dan laporan',
    description:
      'Mengelola katalog, harga, status, stok fisik, dan melihat laporan transaksi.',
  },
  {
    name: 'KASIR',
    title: 'Catat transaksi',
    description:
      'Mencari produk, memilih varian, mengelola keranjang, memproses pembayaran, dan membuat struk.',
  },
  {
    name: 'DAPUR / BARISTA',
    title: 'Proses pesanan',
    description:
      'Melihat antrean masak atau seduh dan memperbarui status pesanan.',
  },
];

export default function HomePage() {
  return (
    <PublicLayout>
      <main>
        <section className="public-hero">
          <div className="hero-copy">
            <span className="eyebrow">
              FOODCOURT BIZPOINT · CIKUPA, KABUPATEN TANGERANG
            </span>

            <h1>WARMINDO Tri Sekawan</h1>

            <p>
              Warung makan Indomie dan minuman sachet yang menjadi lokasi
              studi kasus pengembangan POS Warung BizPoint. Website ini
              memperkenalkan usaha sekaligus sistem operasional yang
              dirancang untuk membantu pencatatan transaksi dan pengelolaan
              barang.
            </p>

            <div className="hero-actions">
              <Link className="btn btn-primary" to="/profil">
                Kenali Usaha
              </Link>
              <Link className="btn btn-outline" to="/login">
                Masuk ke Sistem POS
              </Link>
            </div>

            <div className="hero-meta">
              <span><i /> Dokumentasi lokasi usaha</span>
              <span><i /> Sistem simulasi tiga peran</span>
            </div>
          </div>

          <div className="hero-art">
            <img
              src="/images/lapangan/warmindo-storefront.png"
              alt="Tampak depan kios WARMINDO Tri Sekawan di Foodcourt Bizpoint"
            />

            <div className="hero-caption">
              <span>LOKASI STUDI KASUS</span>
              <strong>Foodcourt Bizpoint</strong>
              <small>Cikupa, Kabupaten Tangerang, Banten</small>
            </div>
          </div>
        </section>

        <section className="photo-strip" aria-label="Dokumentasi usaha">
          <figure>
            <img
              src="/images/lapangan/bizpoint-exterior.png"
              alt="Area gedung Bizpoint"
              loading="lazy"
            />
            <figcaption>Area Bizpoint</figcaption>
          </figure>

          <figure>
            <img
              src="/images/lapangan/warmindo-product-display.png"
              alt="Persediaan produk dan barang dagangan di warung"
              loading="lazy"
            />
            <figcaption>Persediaan produk</figcaption>
          </figure>

          <figure>
            <img
              src="/images/lapangan/warmindo-counter.png"
              alt="Area konter dan produk minuman di warung"
              loading="lazy"
            />
            <figcaption>Area pelayanan</figcaption>
          </figure>
        </section>

        <section className="public-section" id="layanan">
          <div className="section-intro">
            <span className="eyebrow">KATEGORI USAHA</span>
            <h2>Produk yang dikelola</h2>
            <p>
              Kategori ini mengikuti katalog barang yang digunakan dalam
              sistem POS.
            </p>
          </div>

          <div className="public-card-grid">
            {categories.map((category) => (
              <article className="public-card" key={category.title}>
                <h3>{category.title}</h3>
                <p>{category.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="system-section">
          <div className="section-intro light">
            <span className="eyebrow">POS WARUNG BIZPOINT</span>
            <h2>Satu sistem untuk tiga peran</h2>
            <p>
              Alur aplikasi dibagi berdasarkan kebutuhan operasional Owner,
              Kasir, dan Dapur/Barista.
            </p>
          </div>

          <div className="role-grid">
            {roles.map((role) => (
              <article className="role-card" key={role.name}>
                <span className="role-index">{role.name}</span>
                <h3>{role.title}</h3>
                <p>{role.description}</p>
              </article>
            ))}
          </div>

          <div className="system-cta">
            <div>
              <h3>Gunakan simulasi POS</h3>
              <p>Masuk sesuai peran untuk mencoba alur operasional.</p>
            </div>

            <Link className="btn btn-light" to="/login">
              Buka Login POS →
            </Link>
          </div>
        </section>

        <section className="public-bottom-cta">
          <div>
            <span className="eyebrow">TENTANG USAHA</span>
            <h2>Berangkat dari kegiatan warung sehari-hari.</h2>
            <p>
              Pelajari profil WARMINDO Tri Sekawan dan alasan pengembangan
              sistem POS.
            </p>
          </div>

          <Link className="btn btn-primary" to="/profil">
            Baca Profil Usaha
          </Link>
        </section>
      </main>
    </PublicLayout>
  );
}
