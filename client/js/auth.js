// ── Config ────────────────────────────────────────────────
const API_BASE = 'http://localhost:5000/api/auth';

// ── Toast Notifications ───────────────────────────────────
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

// ── Alert Box ─────────────────────────────────────────────
function showAlert(elementId, message, type = 'error') {
  const el = document.getElementById(elementId);
  if (!el) return;
  el.textContent = message;
  el.className = `alert alert-${type} show`;
}
function clearAlert(elementId) {
  const el = document.getElementById(elementId);
  if (el) el.className = 'alert';
}

// ── Button Loading State ──────────────────────────────────
function setLoading(btn, spinner, loading) {
  btn.disabled = loading;
  spinner.style.display = loading ? 'block' : 'none';
  const label = btn.querySelector('.btn-label');
  if (label) label.style.opacity = loading ? '0' : '1';
}

// ── Password Toggle ───────────────────────────────────────
document.querySelectorAll('.pwd-toggle').forEach((btn) => {
  btn.addEventListener('click', () => {
    const input = btn.previousElementSibling;
    const isHidden = input.type === 'password';
    input.type = isHidden ? 'text' : 'password';
    btn.textContent = isHidden ? '🙈' : '👁️';
  });
});

// ── Email Validation ──────────────────────────────────────
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// ══════════════════════════════════════════════════════════
//  SIGNUP
// ══════════════════════════════════════════════════════════
const signupForm = document.getElementById('signup-form');
if (signupForm) {
  // Redirect if already logged in
  if (localStorage.getItem('flexmail_token')) {
    window.location.href = 'dashboard.html';
  }

  signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAlert('signup-alert');

    const name     = document.getElementById('name').value.trim();
    const email    = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const confirmPwd = document.getElementById('confirm-password')?.value;
    const btn      = document.getElementById('signup-btn');
    const spinner  = document.getElementById('signup-spinner');

    // Client-side validation
    if (!name || !email || !password) {
      return showAlert('signup-alert', 'All fields are required.');
    }
    if (name.length < 2) {
      return showAlert('signup-alert', 'Name must be at least 2 characters.');
    }
    if (!isValidEmail(email)) {
      return showAlert('signup-alert', 'Please enter a valid email address.');
    }
    if (password.length < 6) {
      return showAlert('signup-alert', 'Password must be at least 6 characters.');
    }
    if (confirmPwd !== undefined && password !== confirmPwd) {
      return showAlert('signup-alert', 'Passwords do not match.');
    }

    setLoading(btn, spinner, true);

    try {
      const res = await fetch(`${API_BASE}/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();

      if (data.success) {
        localStorage.setItem('flexmail_token', data.token);
        localStorage.setItem('flexmail_user', JSON.stringify(data.user));
        showToast('Account created! Redirecting…', 'success');
        setTimeout(() => (window.location.href = 'dashboard.html'), 1200);
      } else {
        showAlert('signup-alert', data.message || 'Signup failed.');
      }
    } catch (err) {
      showAlert('signup-alert', 'Cannot reach server. Is the backend running?');
    } finally {
      setLoading(btn, spinner, false);
    }
  });
}

// ══════════════════════════════════════════════════════════
//  LOGIN
// ══════════════════════════════════════════════════════════
const loginForm = document.getElementById('login-form');
if (loginForm) {
  // Redirect if already logged in
  if (localStorage.getItem('flexmail_token')) {
    window.location.href = 'dashboard.html';
  }

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAlert('login-alert');

    const email    = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const btn      = document.getElementById('login-btn');
    const spinner  = document.getElementById('login-spinner');

    if (!email || !password) {
      return showAlert('login-alert', 'Please enter your email and password.');
    }
    if (!isValidEmail(email)) {
      return showAlert('login-alert', 'Please enter a valid email address.');
    }

    setLoading(btn, spinner, true);

    try {
      const res = await fetch(`${API_BASE}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (data.success) {
        localStorage.setItem('flexmail_token', data.token);
        localStorage.setItem('flexmail_user', JSON.stringify(data.user));
        showToast('Login successful! Redirecting…', 'success');
        setTimeout(() => (window.location.href = 'dashboard.html'), 1200);
      } else {
        showAlert('login-alert', data.message || 'Login failed.');
      }
    } catch (err) {
      showAlert('login-alert', 'Cannot reach server. Is the backend running?');
    } finally {
      setLoading(btn, spinner, false);
    }
  });
}
