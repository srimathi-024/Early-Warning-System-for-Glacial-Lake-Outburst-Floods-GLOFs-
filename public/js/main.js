/* ===== GLACIOALERT – MAIN SHARED JS ===== */

// ===== API Helper =====
const API = {
  base: window.location.port === '' || window.location.port === '3000' ? '/api' : 'http://localhost:3000/api',
  getToken: () => localStorage.getItem('ga_token'),

  async fetch(url, options = {}) {
    const token = API.getToken();
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const res = await fetch(API.base + url, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Request failed');
    return data;
  },

  get: (url) => API.fetch(url),
  post: (url, body) => API.fetch(url, { method: 'POST', body: JSON.stringify(body) }),
  put: (url, body) => API.fetch(url, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (url) => API.fetch(url, { method: 'DELETE' }),
};

// ===== Toast Notifications =====
const Toast = {
  show(title, msg, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const iconMap = { success: 'fa-check-circle', error: 'fa-times-circle', warning: 'fa-exclamation-triangle', info: 'fa-info-circle' };
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.innerHTML = `
      <i class="fas ${iconMap[type] || 'fa-info-circle'}"></i>
      <div class="toast-body">
        <div class="toast-title">${title}</div>
        ${msg ? `<div class="toast-msg">${msg}</div>` : ''}
      </div>
      <button class="toast-close" onclick="this.closest('.toast').remove()">&times;</button>
    `;
    container.appendChild(el);
    setTimeout(() => { el.classList.add('fade-out'); setTimeout(() => el.remove(), 350); }, 4000);
  },
  success: (t, m) => Toast.show(t, m, 'success'),
  error: (t, m) => Toast.show(t, m, 'error'),
  warning: (t, m) => Toast.show(t, m, 'warning'),
  info: (t, m) => Toast.show(t, m, 'info'),
};

// ===== Loading Spinner =====
const Loader = {
  show() { const o = document.getElementById('loading-overlay'); if (o) o.classList.add('show'); },
  hide() { const o = document.getElementById('loading-overlay'); if (o) o.classList.remove('show'); },
};

// ===== Dark Mode =====
const Theme = {
  init() {
    const saved = localStorage.getItem('ga_theme') || 'light';
    document.documentElement.setAttribute('data-theme', saved);
    this.updateBtn(saved);
  },
  toggle() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('ga_theme', next);
    this.updateBtn(next);
  },
  updateBtn(theme) {
    const btn = document.getElementById('theme-toggle');
    if (!btn) return;
    btn.innerHTML = theme === 'dark'
      ? '<i class="fas fa-sun"></i>'
      : '<i class="fas fa-moon"></i>';
    btn.title = theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode';
  }
};

// ===== Sidebar Toggle =====
const Sidebar = {
  init() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    const hamburger = document.getElementById('hamburger-btn');
    if (!sidebar) return;

    // Highlight active link
    const links = sidebar.querySelectorAll('.nav-item');
    links.forEach(l => {
      const href = l.getAttribute('href');
      if (href && window.location.pathname.endsWith(href)) {
        l.classList.add('active');
      }
    });

    // Toggle
    hamburger?.addEventListener('click', () => {
      sidebar.classList.toggle('open');
      overlay?.classList.toggle('show');
    });
    overlay?.addEventListener('click', () => {
      sidebar.classList.remove('open');
      overlay?.classList.remove('show');
    });
  }
};

// ===== Real-time Clock =====
const Clock = {
  init() {
    const el = document.getElementById('navbar-clock');
    if (!el) return;
    const update = () => {
      const now = new Date();
      el.textContent = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    };
    update();
    setInterval(update, 1000);
  }
};

// ===== Confirmation Dialog =====
function confirmDialog(message) {
  return new Promise(resolve => {
    const overlay = document.getElementById('confirm-modal');
    if (!overlay) { resolve(window.confirm(message)); return; }
    document.getElementById('confirm-message').textContent = message;
    overlay.classList.add('show');
    const yes = document.getElementById('confirm-yes');
    const no = document.getElementById('confirm-no');
    const close = () => { overlay.classList.remove('show'); yes.removeEventListener('click', onYes); no.removeEventListener('click', onNo); };
    const onYes = () => { close(); resolve(true); };
    const onNo = () => { close(); resolve(false); };
    yes.addEventListener('click', onYes);
    no.addEventListener('click', onNo);
  });
}

// ===== Risk Badge HTML =====
function riskBadge(level) {
  const classes = { Low: 'badge-low', Medium: 'badge-medium', High: 'badge-high', Critical: 'badge-critical' };
  return `<span class="badge ${classes[level] || 'badge-low'}">${level || 'N/A'}</span>`;
}

function severityBadge(severity) {
  return riskBadge(severity);
}

function statusBadge(status) {
  const cl = { Active: 'badge-active', Resolved: 'badge-resolved', Acknowledged: 'badge-acknowledged', Online: 'badge-online', Offline: 'badge-offline', Degraded: 'badge-degraded' };
  return `<span class="badge ${cl[status] || 'badge-active'}">${status || 'N/A'}</span>`;
}

// ===== Progress Fill Class =====
function fillClass(level) {
  if (!level) return 'fill-low';
  const l = level.toLowerCase();
  if (l === 'critical') return 'fill-critical';
  if (l === 'high') return 'fill-high';
  if (l === 'medium') return 'fill-medium';
  return 'fill-low';
}

function waterFillClass(pct) {
  if (pct >= 80) return 'fill-critical';
  if (pct >= 60) return 'fill-high';
  if (pct >= 40) return 'fill-medium';
  return 'fill-low';
}

// ===== Format Date =====
function fmtDate(d) {
  if (!d) return 'N/A';
  return new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function fmtDateOnly(d) {
  if (!d) return 'N/A';
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

// ===== Auth Guard =====
function checkAuth() {
  const path = window.location.pathname;
  const isProtectedPage = path.endsWith('dashboard.html') || 
                          path.endsWith('monitoring.html') || 
                          path.endsWith('alerts.html') || 
                          path.endsWith('reports.html');

  if (isProtectedPage) {
    const token = localStorage.getItem('ga_token');
    if (!token) {
      window.location.href = 'login.html';
      return false;
    }
  }
  return true;
}

function requireAdmin() {
  const token = localStorage.getItem('ga_token');
  const role = localStorage.getItem('ga_role');
  if (!token || role !== 'admin') {
    window.location.href = 'login.html';
    return false;
  }
  return true;
}

// Run checkAuth immediately when script loads to prevent screen flashing
checkAuth();

// ===== Init =====
document.addEventListener('DOMContentLoaded', () => {
  Theme.init();
  Sidebar.init();
  Clock.init();

  // Populate dynamic user info in sidebar if logged in
  const userCardName = document.querySelector('.sidebar-user-info .name');
  const userCardRole = document.querySelector('.sidebar-user-info .role');
  const userCardAvatar = document.querySelector('.sidebar-user-avatar');
  const userName = localStorage.getItem('ga_user');
  const userRole = localStorage.getItem('ga_role');

  if (userName) {
    if (userCardName) userCardName.textContent = userName;
    if (userCardRole) {
      userCardRole.textContent = userRole 
        ? userRole.charAt(0).toUpperCase() + userRole.slice(1) 
        : 'User';
    }
    if (userCardAvatar) userCardAvatar.textContent = userName.charAt(0).toUpperCase();

    // Dynamically render CMS Panel link for admins if it doesn't already exist in the HTML
    if (userRole === 'admin') {
      const nav = document.querySelector('.sidebar-nav');
      if (nav && !nav.querySelector('a[href="admin.html"]')) {
        const infoLabel = Array.from(nav.querySelectorAll('.nav-section-label'))
          .find(el => el.textContent.trim() === 'Info');
        if (infoLabel) {
          const adminLabel = document.createElement('div');
          adminLabel.className = 'nav-section-label';
          adminLabel.textContent = 'Admin';

          const adminLink = document.createElement('a');
          adminLink.href = 'admin.html';
          adminLink.className = 'nav-item';
          adminLink.innerHTML = '<i class="fas fa-cog"></i> CMS Panel';
          
          if (window.location.pathname.endsWith('admin.html')) {
            adminLink.classList.add('active');
          }

          nav.insertBefore(adminLabel, infoLabel);
          nav.insertBefore(adminLink, infoLabel);
        }
      }
    }
  }

  const themeBtn = document.getElementById('theme-toggle');
  themeBtn?.addEventListener('click', () => Theme.toggle());

  const logoutBtn = document.getElementById('logout-btn');
  logoutBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    localStorage.removeItem('ga_token');
    localStorage.removeItem('ga_role');
    localStorage.removeItem('ga_user');
    localStorage.removeItem('ga_email');
    Toast.success('Logged Out', 'You have been signed out.');
    setTimeout(() => window.location.href = 'index.html', 1000);
  });
});
