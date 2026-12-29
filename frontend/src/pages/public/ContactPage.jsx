import { Link } from 'react-router';

import PublicLayout from '../../components/layout/PublicLayout';
import '../../styles/legacy/informasi.css';

const contactItems = [
  {
    label: 'Nama Usaha',
    title: 'WARMINDO Tri Sekawan',
    description:
      'Warung makan Indomie, minuman sachet, kopi, dan aneka barang warung.',
  },
  {
    label: 'Alamat Usaha',
    title: 'Foodcourt Bizpoint',
    description: (
      <>
        <address>
          Bizpoint Boulevard Gg. Kav. No. R1/56, Sukamulya,
          Kecamatan Cikupa, Kabupaten Tangerang, Banten 15710.
        </address>
        <p>
          <a
            href="https://maps.google.com/?ftid=0x2e4207340cb6675d:0x7ba8d8cd1daf959e"
            target="_blank"
            rel="noopener noreferrer"
          >
            Buka lokasi di Google Maps
          </a>
        </p>
      </>
    ),
  },
  {
    label: 'Jam Operasional',
    title: '05.00–21.00 WIB',
    description: 'Jam layanan usaha. Hari operasional belum dicantumkan.',
  },
  {
    label: 'Jenis Layanan',
    title: 'Warung makan dan minuman',
    description: 'Mie instan, minuman sachet, kopi, dan kebutuhan warung.',
  },
  {
    label: 'WhatsApp & Telepon',
    title: (
      <a href="tel:+6285559127254">085559127254</a>
    ),
    description: (
      <a
        href="https://wa.me/6285559127254"
        target="_blank"
        rel="noopener noreferrer"
      >
        Hubungi melalui WhatsApp
      </a>
    ),
  },
];

export default function ContactPage() {
  return (
    <PublicLayout>
      <main className="info-main">
        <section className="info-hero">
          <span className="eyebrow">KONTAK & LOKASI</span>
          <h1>Temukan lokasi usaha</h1>
          <p>Informasi identitas dan lokasi WARMINDO Tri Sekawan.</p>
        </section>

        <section className="contact-grid" aria-label="Informasi usaha">
          {contactItems.map((item) => (
            <article className="contact-card" key={item.label}>
              <span className="contact-card-label">{item.label}</span>
              <h2>{item.title}</h2>
              {typeof item.description === 'string' ? (
                <p>{item.description}</p>
              ) : (
                item.description
              )}
            </article>
          ))}
        </section>

        <div className="info-actions">
          <Link className="btn btn-primary" to="/profil">
            Lihat Profil Usaha
          </Link>
          <Link className="btn btn-outline" to="/login">
            Masuk ke Sistem POS
          </Link>
        </div>
      </main>
    </PublicLayout>
  );
}
