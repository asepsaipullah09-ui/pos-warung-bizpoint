import { Link } from 'react-router';

const navigation = [
  { label: 'Beranda', to: '/' },
  { label: 'Login', to: '/login' },
  { label: 'Owner', to: '/owner' },
  { label: 'Kasir', to: '/kasir' },
  { label: 'Dapur', to: '/dapur' },
];

export default function PageLayout({ eyebrow, title, description, children }) {
  return (
    <div className="app-shell">
      <header className="app-header">
        <Link to="/" className="brand">
          <span className="brand-mark">W</span>
          <span>
            <strong>WARMINDO Tri Sekawan</strong>
            <small>POS Warung BizPoint</small>
          </span>
        </Link>

        <nav className="app-navigation">
          {navigation.map((item) => (
            <Link key={item.to} to={item.to}>
              {item.label}
            </Link>
          ))}
        </nav>
      </header>

      <main className="app-main">
        <section className="page-heading">
          <span className="eyebrow">{eyebrow}</span>
          <h1>{title}</h1>
          <p>{description}</p>
        </section>

        {children}
      </main>

      <footer className="app-footer">
        WARMINDO Tri Sekawan · Foodcourt Bizpoint
      </footer>
    </div>
  );
}
