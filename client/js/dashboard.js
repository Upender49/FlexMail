// ── Config ────────────────────────────────────────────────
const API_BASE = 'http://localhost:5000/api/auth';

// ── Toast (same helper) ───────────────────────────────────
function showToast(message, type = 'success') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }
  const icons = { success: '✅', error: '❌' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type] || '🔔'}</span><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('hiding');
    setTimeout(() => toast.remove(), 320);
  }, 3500);
}

// ── Guard: Redirect if not logged in ─────────────────────
const token = localStorage.getItem('flexmail_token');
if (!token) {
  window.location.href = 'login.html';
}

// ── Load User Data ────────────────────────────────────────
const storedUser = JSON.parse(localStorage.getItem('flexmail_user') || '{}');

// ── DOM Elements ──────────────────────────────────────────
const welcomeNameEl  = document.getElementById('welcome-name');
const userNameEl     = document.getElementById('info-name');
const userEmailEl    = document.getElementById('info-email');
const userJoinedEl   = document.getElementById('info-joined');
const logoutBtn      = document.getElementById('logout-btn');

// ── Populate basic info from localStorage immediately ─────
if (welcomeNameEl) welcomeNameEl.textContent = `Hello, ${storedUser.name || 'User'} 👋`;
if (userNameEl)    userNameEl.textContent = storedUser.name || '—';
if (userEmailEl)   userEmailEl.textContent = storedUser.email || '—';

// ── Verify token with backend ─────────────────────────────
async function verifySession() {
  try {
    const res = await fetch(`${API_BASE}/protected`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();

    if (!data.success) {
      // Token invalid or expired
      localStorage.removeItem('flexmail_token');
      localStorage.removeItem('flexmail_user');
      showToast('Session expired. Please log in again.', 'error');
      setTimeout(() => (window.location.href = 'login.html'), 1500);
      return;
    }

    // Update with server data
    const user = data.user;
    if (welcomeNameEl) welcomeNameEl.textContent = `Hello, ${user.name} 👋`;
    if (userNameEl)    userNameEl.textContent = user.name;
    if (userEmailEl)   userEmailEl.textContent = user.email;

    // Format joined date from JWT iat
    if (userJoinedEl && user.iat) {
      const joined = new Date(user.iat * 1000);
      userJoinedEl.textContent = joined.toLocaleDateString('en-US', {
        year: 'numeric', month: 'long', day: 'numeric',
      });
    }
  } catch (err) {
    console.warn('Could not verify session with backend:', err.message);
    // Keep using cached data — don't log out if network is temporarily down
  }
}

verifySession();

// ── Logout ────────────────────────────────────────────────
if (logoutBtn) {
  logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('flexmail_token');
    localStorage.removeItem('flexmail_user');
    showToast('Logged out successfully.', 'success');
    setTimeout(() => (window.location.href = 'login.html'), 900);
  });
}
