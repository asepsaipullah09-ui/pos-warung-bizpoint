import { useEffect } from 'react';
import { useNavigate } from 'react-router';

import PageLayout from './PageLayout';
import {
  getCurrentSession,
  getDashboardPath,
  logoutUser,
} from '../../services/authService';

export default function DashboardPlaceholder({ role, description }) {
  const navigate = useNavigate();

  useEffect(() => {
    const session = getCurrentSession();

    if (!session) {
      navigate('/login', { replace: true });
      return;
    }

    if (session.role !== role.toLowerCase()) {
      const destination = getDashboardPath(session.role);
      navigate(destination || '/login', { replace: true });
    }
  }, [navigate, role]);

  function handleLogout() {
    logoutUser();
    navigate('/login', { replace: true });
  }

  return (
    <PageLayout
      eyebrow={`DASHBOARD ${role.toUpperCase()}`}
      title={`Dashboard ${role}`}
      description={description}
    >
      <div className="migration-note">
        <strong>Dashboard sedang dalam tahap migrasi.</strong>
        <p>
          Fitur dashboard dari aplikasi HTML lama akan dipindahkan
          secara bertahap.
        </p>

        <button
          type="button"
          className="btn btn-primary"
          onClick={handleLogout}
        >
          Keluar
        </button>
      </div>
    </PageLayout>
  );
}
