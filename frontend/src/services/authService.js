const SESSION_KEY = 'warung_bizpoint_session_v1';

const USERS_DB = [
  {
    username: 'kasir',
    password: '123',
    role: 'kasir',
    nama: 'Kasir Frontliner',
  },
  {
    username: 'dapur',
    password: '123',
    role: 'dapur',
    nama: 'Barista & Dapur',
  },
  {
    username: 'owner',
    password: '123',
    role: 'owner',
    nama: 'Owner WARMINDO Tri Sekawan',
  },
];

const ROLE_ROUTES = {
  owner: '/owner',
  kasir: '/kasir',
  dapur: '/dapur',
};

export function getDashboardPath(role) {
  return ROLE_ROUTES[role] || null;
}

export function getCurrentSession() {
  const raw = localStorage.getItem(SESSION_KEY);

  try {
    return raw ? JSON.parse(raw) : null;
  } catch {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
}

export function loginUser(username, password) {
  const cleanUser = String(username || '').trim().toLowerCase();
  const cleanPass = String(password || '').trim();

  const found = USERS_DB.find(
    (user) =>
      user.username === cleanUser &&
      user.password === cleanPass
  );

  if (!found) {
    return {
      success: false,
      message:
        'Username atau password salah. Lihat halaman Bantuan untuk informasi akun simulasi.',
    };
  }

  const sessionData = {
    username: found.username,
    role: found.role,
    nama: found.nama,
    loginTime: new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    }),
  };

  localStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));

  return {
    success: true,
    redirect: getDashboardPath(found.role),
  };
}

export function logoutUser() {
  localStorage.removeItem(SESSION_KEY);
}
