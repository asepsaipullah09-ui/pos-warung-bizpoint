import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';

import {
  getCurrentSession,
  getDashboardPath,
  loginUser,
} from '../../services/authService';

import '../../styles/legacy/global.css';
import '../../styles/legacy/login.css';

export default function LoginPage() {
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const session = getCurrentSession();
    const destination = session
      ? getDashboardPath(session.role)
      : null;

    if (destination) {
      navigate(destination, { replace: true });
    }
  }, [navigate]);

  function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const result = loginUser(username, password);

    if (result.success) {
      navigate(result.redirect, { replace: true });
      return;
    }

    setError(result.message);
  }

  return (
    <main className="login-wrapper">
      <section className="login-card">
        <div className="login-art" aria-label="Area ilustrasi login">
          <img
            src="/images/Login.png"
            alt="Ilustrasi minuman kopi"
            className="login-art-image"
          />
        </div>

        <div className="login-panel">
          <div className="login-header">
            <div className="login-brand">
              <img
                src="/images/branding/logo-hijau.png"
                alt="Logo WARMINDO Tri Sekawan"
                className="login-brand-logo"
              />
              <span className="login-logo">
                WARMINDO Tri Sekawan
              </span>
            </div>

            <h1>Sistem Kasir & Foodcourt</h1>
            <p>Masuk sesuai peran operasional Anda</p>
          </div>

          <div
            className={`error-alert${error ? ' show' : ''}`}
            role="alert"
            aria-live="polite"
          >
            {error}
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="username">Username</label>
              <input
                type="text"
                id="username"
                className="form-control"
                placeholder="Masukkan username"
                autoComplete="username"
                value={username}
                onChange={(event) => {
                  setUsername(event.target.value);
                  setError('');
                }}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                className="form-control"
                placeholder="Masukkan password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setError('');
                }}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-login"
            >
              Masuk ke Sistem
            </button>
          </form>

          <p className="login-home-link">
            Kredensial akun simulasi tersedia di{' '}
            <Link to="/bantuan">halaman Bantuan</Link>.
          </p>

          <p className="login-home-link">
            <Link to="/">← Beranda</Link> ·{' '}
            <Link to="/bantuan">Bantuan</Link> ·{' '}
            <Link to="/kontak">Kontak</Link>
          </p>
        </div>
      </section>
    </main>
  );
}
