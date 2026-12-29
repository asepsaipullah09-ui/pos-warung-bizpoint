import { Link, NavLink } from 'react-router';

import '../../styles/legacy/global.css';
import '../../styles/legacy/beranda.css';

const navigation = [
  { label: 'Beranda', to: '/', end: true },
  { label: 'Profil Usaha', to: '/profil' },
  { label: 'Bantuan', to: '/bantuan' },
  { label: 'Kontak', to: '/kontak' },
];

export default function PublicLayout({ children }) {
  return (
    <div className="public-page">
      <header className="public-header">
        <Link
          className="public-brand"
          to="/"
          aria-label="WARMINDO Tri Sekawan, Beranda"
        >
          <img
            className="public-brand-logo"
            src="/images/branding/logo-hijau.png"
            alt="Logo WARMINDO Tri Sekawan"
          />
          <span>
            WARMINDO Tri Sekawan
            <small>Foodcourt Bizpoint</small>
          </span>
        </Link>

        <nav className="public-nav" aria-label="Navigasi utama">
          {navigation.slice(0, 2).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
            >
              {item.label}
            </NavLink>
          ))}

          <a href="/#layanan">Kategori</a>

          {navigation.slice(2).map((item) => (
            <NavLink key={item.to} to={item.to}>
              {item.label}
            </NavLink>
          ))}

          <Link className="btn btn-primary nav-login" to="/login">
            Masuk Sistem
          </Link>
        </nav>
      </header>

      {children}

      <footer className="public-footer">
        <strong>WARMINDO Tri Sekawan</strong>
        <span>POS Warung BizPoint · Project Praktikum Desain Web</span>
        <Link to="/login">Login Sistem</Link>

        <nav className="public-footer-links" aria-label="Informasi">
          {navigation.map((item) => (
            <Link key={item.to} to={item.to}>
              {item.label}
            </Link>
          ))}
        </nav>
      </footer>
    </div>
  );
}
