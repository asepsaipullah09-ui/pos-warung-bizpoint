// ============================================================================
// Manajemen Autentikasi (Login, Proteksi Halaman per Role, dan Logout)
// ============================================================================

const USERS_DB = [
  {
    username: 'kasir',
    password: '123',
    role: 'kasir',
    nama: 'Kasir Frontliner',
    redirect: 'kasir.html'
  },
  {
    username: 'dapur',
    password: '123',
    role: 'dapur',
    nama: 'Barista & Dapur',
    redirect: 'dapur.html'
  },
  {
    username: 'owner',
    password: '123',
    role: 'owner',
    nama: 'Owner WARMINDO Warkop Tri Sekawan',
    redirect: 'owner.html'
  }
];

// Proses Login dari form login.html
function loginUser(username, password) {
  const cleanUser = String(username || '').trim().toLowerCase();
  const cleanPass = String(password || '').trim();

  const found = USERS_DB.find(
    (u) => u.username === cleanUser && u.password === cleanPass
  );

  if (!found) {
    return {
      success: false,
      message: 'Username atau password salah. Lihat halaman Bantuan untuk informasi akun simulasi.'
    };
  }

  const sessionData = {
    username: found.username,
    role: found.role,
    nama: found.nama,
    loginTime: new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit'
    })
  };

  localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(sessionData));
  return {
    success: true,
    redirect: found.redirect
  };
}

// Mengambil data sesi yang sedang aktif
function getCurrentSession() {
  const raw = localStorage.getItem(STORAGE_KEYS.SESSION);
  try {
    return raw ? JSON.parse(raw) : null;
  } catch {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
    return null;
  }
}

// Proteksi halaman: memastikan user sudah login dan sesuai dengan role halaman
function requireRole(allowedRole) {
  const session = getCurrentSession();
  if (!session) {
    window.location.href = 'login.html';
    return null;
  }

  if (allowedRole && session.role !== allowedRole) {
    const target = USERS_DB.find((u) => u.role === session.role);
    window.location.href = target ? target.redirect : 'login.html';
    return null;
  }

  return session;
}

// Proses Logout
function logoutUser() {
  localStorage.removeItem(STORAGE_KEYS.SESSION);
  window.location.href = 'login.html';
}