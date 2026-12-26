/* ==========================================================================
   ClientFlow — Storage, Auth, Seed Data & Shared UI Shell
   Plain <script> (no ES modules) · Works directly via file://
   ========================================================================== */

(function (window) {
  'use strict';

  var DATA_KEY = 'clientflow_data_v1';
  var SESSION_KEY = 'clientflow_session_v1';
  var UI_KEY = 'clientflow_ui_v1';

  var DEMO_ACCOUNT = {
    email: 'admin@clientflow.io',
    password: 'admin123',
    name: 'Alex Morgan',
    role: 'Workspace Admin'
  };

  var CURRENCY_SYMBOLS = {
    USD: '$',
    EUR: '€',
    GBP: '£',
    CAD: 'CA$',
    AUD: 'A$',
    INR: '₹',
    BDT: '৳'
  };

  var AVATAR_COLORS = [
    'avatar-indigo',
    'avatar-emerald',
    'avatar-amber',
    'avatar-rose',
    'avatar-cyan',
    'avatar-violet',
    'avatar-slate'
  ];

  /* ------------------------------------------------------------------------
     Inline SVG Icons (Lucide-style)
     ------------------------------------------------------------------------ */
  var ICONS = {
    logo: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="M12 12l8-4.5"/><path d="M12 12v9"/><path d="M12 12L4 7.5"/></svg>',
    dashboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>',
    clients: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    projects: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
    payments: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg>',
    panelLeft: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="9" y1="3" x2="9" y2="21"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    chevronDown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    checkCircle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
    alertCircle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
    alertTriangle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    dollar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',
    trendUp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>',
    note: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
    eyeOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    arrowLeft: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>',
    arrowRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>',
    printer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>'
  };

  /* ------------------------------------------------------------------------
     Date & Formatting Helpers
     ------------------------------------------------------------------------ */
  function toISODate(date) {
    var d = new Date(date);
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function monthsAgoDate(monthsAgo, dayOfMonth) {
    var now = new Date();
    var d = new Date(now.getFullYear(), now.getMonth() - monthsAgo, Math.min(dayOfMonth, 28));
    return d;
  }

  function daysFromNow(days) {
    var d = new Date();
    d.setDate(d.getDate() + days);
    return d;
  }

  function uid(prefix) {
    return (prefix || 'id') + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeHref(url) {
    var str = String(url || '').trim();
    if (/^(mailto:|tel:|https?:|#|[a-z0-9._-]+\.html)/i.test(str)) {
      return str;
    }
    return '#';
  }

  function getInitials(name) {
    var parts = String(name || '?').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return '?';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function getAvatarColor(seed) {
    var str = String(seed || '');
    var hash = 0;
    for (var i = 0; i < str.length; i++) {
      hash = (hash * 31 + str.charCodeAt(i)) | 0;
    }
    return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
  }

  function formatDate(dateStr) {
    if (!dateStr) return '—';
    var parts = String(dateStr).slice(0, 10).split('-');
    var d = parts.length === 3
      ? new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]))
      : new Date(dateStr);
    if (isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function formatRelativeTime(isoStr) {
    var d = new Date(isoStr);
    if (isNaN(d.getTime())) return '';
    var diffSec = Math.floor((Date.now() - d.getTime()) / 1000);
    if (diffSec < 60) return 'Just now';
    var diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return diffMin + 'm ago';
    var diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return diffHr + 'h ago';
    var diffDay = Math.floor(diffHr / 24);
    if (diffDay < 7) return diffDay + 'd ago';
    return formatDate(isoStr);
  }

  function formatCurrency(amount, currencyOverride) {
    var num = Number(amount) || 0;
    var settings = getSettings();
    var code = currencyOverride || settings.currency || 'USD';
    var sym = CURRENCY_SYMBOLS[code] || '$';
    var formatted = Math.abs(num).toLocaleString('en-US', {
      minimumFractionDigits: num % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2
    });
    return (num < 0 ? '-' : '') + sym + formatted;
  }

  function isOverdue(dateStr) {
    if (!dateStr) return false;
    var today = toISODate(new Date());
    return String(dateStr).slice(0, 10) < today;
  }

  function statusBadgeClass(status) {
    switch (String(status || '').toLowerCase()) {
      case 'active':
      case 'completed':
      case 'paid':
        return 'badge-success';
      case 'lead':
      case 'in progress':
      case 'review':
      case 'due':
        return 'badge-warning';
      case 'inactive':
      case 'overdue':
        return 'badge-danger';
      case 'planning':
        return 'badge-info';
      case 'on hold':
      default:
        return 'badge-neutral';
    }
  }

  /* ------------------------------------------------------------------------
     Theme & UI Preferences (Applied Immediately to Avoid Flash)
     ------------------------------------------------------------------------ */
  function getUI() {
    try {
      var raw = localStorage.getItem(UI_KEY);
      var parsed = raw ? JSON.parse(raw) : {};
      return {
        theme: parsed.theme === 'dark' ? 'dark' : 'light',
        sidebarCollapsed: Boolean(parsed.sidebarCollapsed)
      };
    } catch (e) {
      return { theme: 'light', sidebarCollapsed: false };
    }
  }

  function saveUI(patch) {
    var current = getUI();
    var next = Object.assign({}, current, patch);
    try {
      localStorage.setItem(UI_KEY, JSON.stringify(next));
    } catch (e) {
      // Ignore storage errors
    }
    return next;
  }

  function applyTheme(theme) {
    var resolved = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', resolved);
    saveUI({ theme: resolved });
    var toggles = document.querySelectorAll('[data-theme-toggle]');
    toggles.forEach(function (btn) {
      btn.innerHTML = resolved === 'dark' ? ICONS.sun : ICONS.moon;
      btn.setAttribute('title', resolved === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      btn.setAttribute('aria-label', resolved === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    });
    window.dispatchEvent(new CustomEvent('clientflow:themechange', { detail: { theme: resolved } }));
  }

  function toggleTheme() {
    var current = document.documentElement.getAttribute('data-theme') || getUI().theme;
    applyTheme(current === 'dark' ? 'light' : 'dark');
  }

  // Apply theme right away before DOM paints
  (function initThemeImmediate() {
    var ui = getUI();
    document.documentElement.setAttribute('data-theme', ui.theme);
  })();

  /* ------------------------------------------------------------------------
     Seed Sample Data (Dynamic Dates Relative to Today)
     ------------------------------------------------------------------------ */
  function buildSeedData() {
    var now = new Date();
    var currentYear = now.getFullYear();
    var currentMonth = now.getMonth();

    function monthDateStr(offsetMonths, day) {
      return toISODate(new Date(currentYear, currentMonth - offsetMonths, Math.min(day, 28)));
    }

    var clients = [
      {
        id: 'cli_northstar',
        name: 'Sarah Jenkins',
        company: 'Northstar Digital',
        email: 'sarah@northstardigital.co',
        phone: '+1 (415) 555-0192',
        status: 'Active',
        createdAt: monthsAgoDate(5, 11).toISOString()
      },
      {
        id: 'cli_verdant',
        name: 'Marcus Chen',
        company: 'Verdant Health',
        email: 'm.chen@verdanthealth.io',
        phone: '+1 (212) 555-0148',
        status: 'Active',
        createdAt: monthsAgoDate(4, 6).toISOString()
      },
      {
        id: 'cli_atelier',
        name: 'Elena Rostova',
        company: 'Atelier Studio',
        email: 'elena@atelierstudio.design',
        phone: '+1 (310) 555-0167',
        status: 'Active',
        createdAt: monthsAgoDate(3, 19).toISOString()
      },
      {
        id: 'cli_beacon',
        name: 'David Morales',
        company: 'Beacon Logistics',
        email: 'david@beaconlogistics.com',
        phone: '+1 (512) 555-0133',
        status: 'Lead',
        createdAt: daysFromNow(-12).toISOString()
      },
      {
        id: 'cli_kestrel',
        name: 'Priya Patel',
        company: 'Kestrel FinTech',
        email: 'priya@kestrelfintech.com',
        phone: '+1 (617) 555-0185',
        status: 'Active',
        createdAt: monthsAgoDate(2, 14).toISOString()
      },
      {
        id: 'cli_harbor',
        name: 'Liam O\'Connor',
        company: 'Harbor Coffee Co.',
        email: 'liam@harborcoffee.co',
        phone: '+1 (206) 555-0121',
        status: 'Lead',
        createdAt: daysFromNow(-5).toISOString()
      },
      {
        id: 'cli_solstice',
        name: 'Hannah Brooks',
        company: 'Solstice Events',
        email: 'hannah@solsticeevents.com',
        phone: '+1 (303) 555-0174',
        status: 'Inactive',
        createdAt: monthsAgoDate(6, 8).toISOString()
      }
    ];

    var projects = [
      {
        id: 'prj_ns_web',
        clientId: 'cli_northstar',
        title: 'Brand Website Redesign',
        deadline: toISODate(daysFromNow(11)),
        budget: 9500,
        status: 'In Progress',
        createdAt: monthsAgoDate(1, 14).toISOString()
      },
      {
        id: 'prj_vh_portal',
        clientId: 'cli_verdant',
        title: 'Patient Onboarding Portal',
        deadline: toISODate(daysFromNow(24)),
        budget: 14200,
        status: 'In Progress',
        createdAt: monthsAgoDate(2, 4).toISOString()
      },
      {
        id: 'prj_at_shop',
        clientId: 'cli_atelier',
        title: 'E-Commerce Lookbook',
        deadline: toISODate(daysFromNow(4)),
        budget: 6800,
        status: 'Review',
        createdAt: monthsAgoDate(1, 20).toISOString()
      },
      {
        id: 'prj_kf_dash',
        clientId: 'cli_kestrel',
        title: 'Investor Reporting Dashboard',
        deadline: toISODate(daysFromNow(-3)),
        budget: 12000,
        status: 'In Progress',
        createdAt: monthsAgoDate(1, 5).toISOString()
      },
      {
        id: 'prj_bl_audit',
        clientId: 'cli_beacon',
        title: 'UX Audit & Discovery Sprint',
        deadline: toISODate(daysFromNow(19)),
        budget: 3500,
        status: 'Planning',
        createdAt: daysFromNow(-10).toISOString()
      },
      {
        id: 'prj_hc_brand',
        clientId: 'cli_harbor',
        title: 'Subscription Landing Page',
        deadline: toISODate(daysFromNow(32)),
        budget: 4200,
        status: 'Planning',
        createdAt: daysFromNow(-4).toISOString()
      },
      {
        id: 'prj_ns_seo',
        clientId: 'cli_northstar',
        title: 'SEO & Performance Overhaul',
        deadline: monthDateStr(1, 18),
        budget: 4800,
        status: 'Completed',
        createdAt: monthsAgoDate(3, 8).toISOString()
      },
      {
        id: 'prj_se_site',
        clientId: 'cli_solstice',
        title: 'Annual Summit Microsite',
        deadline: monthDateStr(3, 22),
        budget: 5600,
        status: 'Completed',
        createdAt: monthsAgoDate(5, 3).toISOString()
      }
    ];

    var payments = [
      {
        id: 'pay_1031',
        invoiceNumber: 'INV-1031',
        clientId: 'cli_solstice',
        projectId: 'prj_se_site',
        amount: 3200,
        date: monthDateStr(5, 16),
        status: 'Paid',
        description: 'Discovery & wireframing milestone',
        createdAt: monthsAgoDate(5, 16).toISOString()
      },
      {
        id: 'pay_1032',
        invoiceNumber: 'INV-1032',
        clientId: 'cli_northstar',
        projectId: 'prj_ns_seo',
        amount: 2400,
        date: monthDateStr(4, 10),
        status: 'Paid',
        description: 'Technical SEO audit & setup',
        createdAt: monthsAgoDate(4, 10).toISOString()
      },
      {
        id: 'pay_1033',
        invoiceNumber: 'INV-1033',
        clientId: 'cli_solstice',
        projectId: 'prj_se_site',
        amount: 2400,
        date: monthDateStr(4, 24),
        status: 'Paid',
        description: 'Final launch & handoff balance',
        createdAt: monthsAgoDate(4, 24).toISOString()
      },
      {
        id: 'pay_1034',
        invoiceNumber: 'INV-1034',
        clientId: 'cli_verdant',
        projectId: 'prj_vh_portal',
        amount: 5200,
        date: monthDateStr(3, 12),
        status: 'Paid',
        description: 'Initial architecture & UI kit',
        createdAt: monthsAgoDate(3, 12).toISOString()
      },
      {
        id: 'pay_1035',
        invoiceNumber: 'INV-1035',
        clientId: 'cli_atelier',
        projectId: 'prj_at_shop',
        amount: 1900,
        date: monthDateStr(3, 25),
        status: 'Paid',
        description: 'Brand direction & moodboard',
        createdAt: monthsAgoDate(3, 25).toISOString()
      },
      {
        id: 'pay_1036',
        invoiceNumber: 'INV-1036',
        clientId: 'cli_northstar',
        projectId: 'prj_ns_seo',
        amount: 2400,
        date: monthDateStr(2, 9),
        status: 'Paid',
        description: 'Core Web Vitals optimization',
        createdAt: monthsAgoDate(2, 9).toISOString()
      },
      {
        id: 'pay_1037',
        invoiceNumber: 'INV-1037',
        clientId: 'cli_kestrel',
        projectId: 'prj_kf_dash',
        amount: 6000,
        date: monthDateStr(2, 21),
        status: 'Paid',
        description: '50% kickoff deposit',
        createdAt: monthsAgoDate(2, 21).toISOString()
      },
      {
        id: 'pay_1038',
        invoiceNumber: 'INV-1038',
        clientId: 'cli_verdant',
        projectId: 'prj_vh_portal',
        amount: 4500,
        date: monthDateStr(1, 14),
        status: 'Paid',
        description: 'Frontend prototype delivery',
        createdAt: monthsAgoDate(1, 14).toISOString()
      },
      {
        id: 'pay_1039',
        invoiceNumber: 'INV-1039',
        clientId: 'cli_atelier',
        projectId: 'prj_at_shop',
        amount: 3400,
        date: monthDateStr(1, 22),
        status: 'Paid',
        description: '50% lookbook build deposit',
        createdAt: monthsAgoDate(1, 22).toISOString()
      },
      {
        id: 'pay_1040',
        invoiceNumber: 'INV-1040',
        clientId: 'cli_northstar',
        projectId: 'prj_ns_web',
        amount: 4750,
        date: monthDateStr(0, Math.max(1, now.getDate() - 8)),
        status: 'Paid',
        description: 'Design system & homepage build',
        createdAt: daysFromNow(-8).toISOString()
      },
      {
        id: 'pay_1041',
        invoiceNumber: 'INV-1041',
        clientId: 'cli_kestrel',
        projectId: 'prj_kf_dash',
        amount: 6000,
        date: monthDateStr(0, Math.max(1, now.getDate() - 4)),
        status: 'Due',
        description: 'Final analytics dashboard delivery',
        createdAt: daysFromNow(-4).toISOString()
      },
      {
        id: 'pay_1042',
        invoiceNumber: 'INV-1042',
        clientId: 'cli_verdant',
        projectId: 'prj_vh_portal',
        amount: 4500,
        date: monthDateStr(0, Math.max(1, now.getDate() - 2)),
        status: 'Due',
        description: 'QA & accessibility sign-off',
        createdAt: daysFromNow(-2).toISOString()
      },
      {
        id: 'pay_1043',
        invoiceNumber: 'INV-1043',
        clientId: 'cli_atelier',
        projectId: 'prj_at_shop',
        amount: 1500,
        date: monthDateStr(0, Math.max(1, now.getDate() - 1)),
        status: 'Paid',
        description: 'Photography art direction add-on',
        createdAt: daysFromNow(-1).toISOString()
      }
    ];

    var notes = [
      {
        id: 'nte_1',
        clientId: 'cli_northstar',
        text: 'Sarah approved the updated hero layout and typography scale. Next review call scheduled for Thursday at 10am PT.',
        createdAt: daysFromNow(-3).toISOString()
      },
      {
        id: 'nte_2',
        clientId: 'cli_northstar',
        text: 'Waiting on high-res product screenshots from the marketing team before final CMS upload.',
        createdAt: daysFromNow(-7).toISOString()
      },
      {
        id: 'nte_3',
        clientId: 'cli_verdant',
        text: 'Compliance team requested WCAG AA contrast verification on all form error messages.',
        createdAt: daysFromNow(-5).toISOString()
      },
      {
        id: 'nte_4',
        clientId: 'cli_kestrel',
        text: 'Demoed quarterly revenue widget to VP of Finance. Final invoice INV-1041 sent for approval.',
        createdAt: daysFromNow(-4).toISOString()
      }
    ];

    var activity = [
      {
        id: 'act_1',
        type: 'payment',
        message: 'Received payment INV-1043 ($1,500) from Atelier Studio',
        createdAt: new Date(Date.now() - 1000 * 60 * 95).toISOString()
      },
      {
        id: 'act_2',
        type: 'payment',
        message: 'Issued invoice INV-1042 ($4,500) to Verdant Health',
        createdAt: daysFromNow(-2).toISOString()
      },
      {
        id: 'act_3',
        type: 'note',
        message: 'Added a review note on Northstar Digital',
        createdAt: daysFromNow(-3).toISOString()
      },
      {
        id: 'act_4',
        type: 'client',
        message: 'Added new lead Liam O\'Connor (Harbor Coffee Co.)',
        createdAt: daysFromNow(-5).toISOString()
      },
      {
        id: 'act_5',
        type: 'payment',
        message: 'Marked invoice INV-1040 ($4,750) as Paid',
        createdAt: daysFromNow(-8).toISOString()
      },
      {
        id: 'act_6',
        type: 'project',
        message: 'Created project "UX Audit & Discovery Sprint" for Beacon Logistics',
        createdAt: daysFromNow(-10).toISOString()
      }
    ];

    return {
      version: 1,
      settings: {
        companyName: 'ClientFlow Studio',
        ownerName: DEMO_ACCOUNT.name,
        email: DEMO_ACCOUNT.email,
        phone: '+1 (555) 234-8910',
        address: '420 Market Street, Suite 500\nSan Francisco, CA 94105',
        currency: 'USD',
        taxRate: 0
      },
      clients: clients,
      projects: projects,
      payments: payments,
      notes: notes,
      activity: activity
    };
  }

  /* ------------------------------------------------------------------------
     Storage Read / Write
     ------------------------------------------------------------------------ */
  function readData() {
    try {
      var raw = localStorage.getItem(DATA_KEY);
      if (!raw) {
        var seed = buildSeedData();
        writeData(seed);
        return seed;
      }
      var parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.clients)) {
        var fresh = buildSeedData();
        writeData(fresh);
        return fresh;
      }
      // Ensure all expected collections exist
      parsed.settings = Object.assign(buildSeedData().settings, parsed.settings || {});
      parsed.projects = Array.isArray(parsed.projects) ? parsed.projects : [];
      parsed.payments = Array.isArray(parsed.payments) ? parsed.payments : [];
      parsed.notes = Array.isArray(parsed.notes) ? parsed.notes : [];
      parsed.activity = Array.isArray(parsed.activity) ? parsed.activity : [];
      return parsed;
    } catch (e) {
      var fallback = buildSeedData();
      writeData(fallback);
      return fallback;
    }
  }

  function writeData(data) {
    try {
      localStorage.setItem(DATA_KEY, JSON.stringify(data));
      return true;
    } catch (e) {
      console.error('Failed to save to localStorage:', e);
      showToast('Storage Error', 'Unable to save changes to localStorage.', 'error');
      return false;
    }
  }

  function logActivity(type, message) {
    var data = readData();
    data.activity.unshift({
      id: uid('act'),
      type: type || 'info',
      message: message,
      createdAt: new Date().toISOString()
    });
    data.activity = data.activity.slice(0, 40);
    writeData(data);
  }

  function getSettings() {
    try {
      var raw = localStorage.getItem(DATA_KEY);
      if (!raw) return buildSeedData().settings;
      var parsed = JSON.parse(raw);
      return (parsed && parsed.settings) ? parsed.settings : buildSeedData().settings;
    } catch (e) {
      return buildSeedData().settings;
    }
  }

  function updateSettings(patch) {
    var data = readData();
    data.settings = Object.assign({}, data.settings, patch);
    writeData(data);
    logActivity('settings', 'Updated workspace profile settings');
    return data.settings;
  }

  function resetDemoData() {
    var seed = buildSeedData();
    writeData(seed);
    return seed;
  }

  function validateImportedData(obj) {
    if (!obj || typeof obj !== 'object') {
      return { valid: false, error: 'The JSON file must contain an object at the root.' };
    }
    var arrays = ['clients', 'projects', 'payments'];
    for (var i = 0; i < arrays.length; i++) {
      if (!Array.isArray(obj[arrays[i]])) {
        return { valid: false, error: 'Missing or invalid "' + arrays[i] + '" array.' };
      }
    }
    return { valid: true };
  }

  function importData(obj) {
    var check = validateImportedData(obj);
    if (!check.valid) return check;
    var base = buildSeedData();
    var normalized = {
      version: 1,
      settings: Object.assign(base.settings, obj.settings || {}),
      clients: obj.clients,
      projects: obj.projects,
      payments: obj.payments,
      notes: Array.isArray(obj.notes) ? obj.notes : [],
      activity: Array.isArray(obj.activity) ? obj.activity : []
    };
    normalized.activity.unshift({
      id: uid('act'),
      type: 'settings',
      message: 'Imported workspace backup (' + normalized.clients.length + ' clients, ' + normalized.projects.length + ' projects)',
      createdAt: new Date().toISOString()
    });
    writeData(normalized);
    return { valid: true, data: normalized };
  }

  function exportDataJSON() {
    var data = readData();
    var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'clientflow-backup-' + toISODate(new Date()) + '.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    logActivity('settings', 'Exported workspace data backup as JSON');
  }

  /* ------------------------------------------------------------------------
     Entity CRUD Helpers
     ------------------------------------------------------------------------ */
  function getClientById(id) {
    var data = readData();
    return data.clients.find(function (c) { return c.id === id; }) || null;
  }

  function getClientName(id, dataOpt) {
    var data = dataOpt || readData();
    var c = data.clients.find(function (item) { return item.id === id; });
    return c ? c.name : 'Unknown Client';
  }

  function nextInvoiceNumber(dataOpt) {
    var data = dataOpt || readData();
    var maxNum = 1040;
    data.payments.forEach(function (p) {
      var m = String(p.invoiceNumber || '').match(/(\d+)$/);
      if (m) {
        var n = parseInt(m[1], 10);
        if (n > maxNum) maxNum = n;
      }
    });
    return 'INV-' + (maxNum + 1);
  }

  /* ------------------------------------------------------------------------
     Authentication / Session Helpers
     ------------------------------------------------------------------------ */
  function getSession() {
    try {
      var raw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function login(email, password, remember) {
    var cleanEmail = String(email || '').trim().toLowerCase();
    var cleanPass = String(password || '');
    if (cleanEmail === DEMO_ACCOUNT.email && cleanPass === DEMO_ACCOUNT.password) {
      var session = {
        email: DEMO_ACCOUNT.email,
        name: getSettings().ownerName || DEMO_ACCOUNT.name,
        role: DEMO_ACCOUNT.role,
        loggedInAt: new Date().toISOString()
      };
      var store = remember ? localStorage : sessionStorage;
      var other = remember ? sessionStorage : localStorage;
      other.removeItem(SESSION_KEY);
      store.setItem(SESSION_KEY, JSON.stringify(session));
      return { ok: true, session: session };
    }
    return { ok: false, error: 'Invalid email or password. Try the demo account below.' };
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    window.location.href = 'index.html';
  }

  function requireAuth() {
    var session = getSession();
    if (!session) {
      window.location.replace('index.html');
      return null;
    }
    return session;
  }

  /* ------------------------------------------------------------------------
     Toast Notifications
     ------------------------------------------------------------------------ */
  function ensureToastContainer() {
    var el = document.getElementById('toastContainer');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toastContainer';
      el.className = 'toast-container';
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    return el;
  }

  function showToast(title, description, type) {
    var kind = type || 'success';
    var container = ensureToastContainer();
    var iconMap = {
      success: ICONS.checkCircle,
      error: ICONS.alertCircle,
      warning: ICONS.alertTriangle,
      info: ICONS.info
    };

    var toast = document.createElement('div');
    toast.className = 'toast toast-' + kind;
    toast.setAttribute('role', 'status');
    toast.innerHTML =
      '<span class="toast-icon">' + (iconMap[kind] || ICONS.info) + '</span>' +
      '<div class="toast-content">' +
        '<div class="toast-title">' + escapeHtml(title) + '</div>' +
        (description ? '<div class="toast-desc">' + escapeHtml(description) + '</div>' : '') +
      '</div>' +
      '<button type="button" class="toast-close" aria-label="Dismiss">' + ICONS.x + '</button>';

    container.appendChild(toast);

    function dismiss() {
      if (toast.classList.contains('leaving')) return;
      toast.classList.add('leaving');
      setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 220);
    }

    toast.querySelector('.toast-close').addEventListener('click', dismiss);
    setTimeout(dismiss, 3800);
  }

  /* ------------------------------------------------------------------------
     Modal & Confirmation Helpers
     ------------------------------------------------------------------------ */
  function openModal(id) {
    var modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    var focusable = modal.querySelector('input:not([type="hidden"]), select, textarea, button.btn-primary');
    if (focusable) {
      setTimeout(function () { focusable.focus(); }, 60);
    }
  }

  function closeModal(id) {
    var modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.remove('open', 'print-active');
    if (!document.querySelector('.modal-overlay.open')) {
      document.body.style.overflow = '';
    }
  }

  var modalListenersBound = false;
  var shellGlobalBound = false;

  function wireModalDismiss() {
    if (modalListenersBound) return;
    modalListenersBound = true;
    document.addEventListener('click', function (e) {
      var closeBtn = e.target.closest('[data-modal-close]');
      if (closeBtn) {
        var targetId = closeBtn.getAttribute('data-modal-close');
        if (targetId) closeModal(targetId);
        else {
          var parentModal = closeBtn.closest('.modal-overlay');
          if (parentModal && parentModal.id) closeModal(parentModal.id);
        }
        return;
      }
      if (e.target.classList && e.target.classList.contains('modal-overlay')) {
        closeModal(e.target.id);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        var openModals = document.querySelectorAll('.modal-overlay.open');
        if (openModals.length > 0) {
          closeModal(openModals[openModals.length - 1].id);
        }
      }
    });
  }

  function confirmAction(options) {
    var opts = Object.assign({
      title: 'Are you sure?',
      message: 'This action cannot be undone.',
      confirmText: 'Delete',
      cancelText: 'Cancel',
      variant: 'danger'
    }, options || {});

    var existing = document.getElementById('globalConfirmModal');
    if (existing) existing.parentNode.removeChild(existing);

    var overlay = document.createElement('div');
    overlay.id = 'globalConfirmModal';
    overlay.className = 'modal-overlay open';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.innerHTML =
      '<div class="modal-dialog modal-dialog-sm">' +
        '<div class="modal-body" style="padding:26px 24px 20px;">' +
          '<div class="confirm-icon ' + (opts.variant === 'danger' ? '' : 'confirm-icon-info') + '">' +
            (opts.variant === 'danger' ? ICONS.trash : ICONS.info) +
          '</div>' +
          '<h3 class="modal-title" style="margin-bottom:8px;">' + escapeHtml(opts.title) + '</h3>' +
          '<p class="confirm-message">' + escapeHtml(opts.message) + '</p>' +
        '</div>' +
        '<div class="modal-footer">' +
          '<button type="button" class="btn btn-secondary" data-confirm-cancel>' + escapeHtml(opts.cancelText) + '</button>' +
          '<button type="button" class="btn ' + (opts.variant === 'danger' ? 'btn-danger' : 'btn-primary') + '" data-confirm-ok>' + escapeHtml(opts.confirmText) + '</button>' +
        '</div>' +
      '</div>';

    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';

    function cleanup() {
      if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      if (!document.querySelector('.modal-overlay.open')) {
        document.body.style.overflow = '';
      }
      document.removeEventListener('keydown', onKey);
    }

    function onKey(e) {
      if (e.key === 'Escape') cleanup();
    }

    document.addEventListener('keydown', onKey);
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) cleanup();
    });
    overlay.querySelector('[data-confirm-cancel]').addEventListener('click', cleanup);
    overlay.querySelector('[data-confirm-ok]').addEventListener('click', function () {
      cleanup();
      if (typeof opts.onConfirm === 'function') opts.onConfirm();
    });
    overlay.querySelector('[data-confirm-ok]').focus();
  }

  /* ------------------------------------------------------------------------
     Animated Number Counter
     ------------------------------------------------------------------------ */
  function animateCounter(el, targetValue, options) {
    if (!el) return;
    var opts = options || {};
    var duration = opts.duration || 680;
    var isCurrency = Boolean(opts.currency);
    var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var end = Number(targetValue) || 0;

    if (prefersReduced) {
      el.textContent = isCurrency ? formatCurrency(end) : end.toLocaleString('en-US');
      return;
    }

    var startTime = null;
    function step(ts) {
      if (!startTime) startTime = ts;
      var progress = Math.min((ts - startTime) / duration, 1);
      // Ease out cubic
      var eased = 1 - Math.pow(1 - progress, 3);
      var current = end * eased;
      el.textContent = isCurrency
        ? formatCurrency(Math.round(current))
        : Math.round(current).toLocaleString('en-US');
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = isCurrency ? formatCurrency(end) : end.toLocaleString('en-US');
      }
    }
    requestAnimationFrame(step);
  }

  /* ------------------------------------------------------------------------
     Shared App Shell (Sidebar + Topbar + Global Search)
     ------------------------------------------------------------------------ */
  function initAppShell(activePage) {
    var session = requireAuth();
    if (!session) return null;

    var data = readData();
    var settings = data.settings;
    var ui = getUI();

    if (ui.sidebarCollapsed) {
      document.body.classList.add('sidebar-collapsed');
    }

    var navItems = [
      { key: 'dashboard', href: 'dashboard.html', label: 'Dashboard', icon: ICONS.dashboard },
      { key: 'clients', href: 'clients.html', label: 'Clients', icon: ICONS.clients, count: data.clients.length },
      { key: 'projects', href: 'projects.html', label: 'Projects', icon: ICONS.projects, count: data.projects.length },
      { key: 'payments', href: 'payments.html', label: 'Payments', icon: ICONS.payments, count: data.payments.filter(function (p) { return p.status === 'Due'; }).length || '' }
    ];

    var ownerName = settings.ownerName || session.name || DEMO_ACCOUNT.name;
    var ownerEmail = settings.email || session.email || DEMO_ACCOUNT.email;
    var ownerInitials = getInitials(ownerName);

    var sidebarEl = document.getElementById('appSidebar');
    if (sidebarEl) {
      var navHtml = navItems.map(function (item) {
        var isActive = item.key === activePage || (activePage === 'client-details' && item.key === 'clients');
        return (
          '<a href="' + item.href + '" class="nav-link' + (isActive ? ' active' : '') + '" data-tooltip="' + escapeHtml(item.label) + '">' +
            item.icon +
            '<span class="nav-label">' + escapeHtml(item.label) + '</span>' +
            (item.count !== '' && item.count !== undefined ? '<span class="nav-badge">' + item.count + '</span>' : '') +
          '</a>'
        );
      }).join('');

      sidebarEl.innerHTML =
        '<a href="dashboard.html" class="sidebar-brand">' +
          '<span class="brand-mark">' + ICONS.logo + '</span>' +
          '<span class="brand-text">' +
            '<span class="brand-name">' + escapeHtml(settings.companyName || 'ClientFlow') + '</span>' +
            '<span class="brand-tag">Client Workspace</span>' +
          '</span>' +
        '</a>' +
        '<nav class="sidebar-nav" aria-label="Main navigation">' +
          '<div class="nav-section-label">Menu</div>' +
          navHtml +
          '<div class="nav-section-label" style="margin-top:12px;">System</div>' +
          '<a href="settings.html" class="nav-link' + (activePage === 'settings' ? ' active' : '') + '" data-tooltip="Settings">' +
            ICONS.settings +
            '<span class="nav-label">Settings</span>' +
          '</a>' +
        '</nav>' +
        '<div class="sidebar-footer">' +
          '<div class="sidebar-user">' +
            '<span class="avatar avatar-sm avatar-indigo">' + escapeHtml(ownerInitials) + '</span>' +
            '<div class="sidebar-user-info">' +
              '<div class="sidebar-user-name">' + escapeHtml(ownerName) + '</div>' +
              '<div class="sidebar-user-role">Administrator</div>' +
            '</div>' +
          '</div>' +
          '<button type="button" class="sidebar-logout-btn" id="sidebarLogoutBtn" title="Sign out">' +
            ICONS.logout +
            '<span>Sign out</span>' +
          '</button>' +
        '</div>';

      var logoutBtn = document.getElementById('sidebarLogoutBtn');
      if (logoutBtn) logoutBtn.addEventListener('click', logout);
    }

    var backdropEl = document.getElementById('sidebarBackdrop');
    if (backdropEl) {
      backdropEl.addEventListener('click', function () {
        document.body.classList.remove('sidebar-mobile-open');
      });
    }

    var topbarEl = document.getElementById('appTopbar');
    if (topbarEl) {
      var isDark = (document.documentElement.getAttribute('data-theme') || ui.theme) === 'dark';
      topbarEl.innerHTML =
        '<div class="topbar-left">' +
          '<button type="button" class="btn-icon mobile-menu-btn" id="mobileMenuBtn" aria-label="Open menu">' + ICONS.menu + '</button>' +
          '<button type="button" class="btn-icon desktop-collapse-btn" id="desktopCollapseBtn" aria-label="Toggle sidebar" title="Toggle sidebar">' + ICONS.panelLeft + '</button>' +
          '<div class="global-search" id="globalSearchWrap">' +
            '<span class="global-search-icon">' + ICONS.search + '</span>' +
            '<input type="search" id="globalSearchInput" class="global-search-input" placeholder="Search clients, projects, invoices..." autocomplete="off" aria-label="Global search">' +
            '<span class="search-kbd">/</span>' +
            '<div class="search-results-dropdown" id="globalSearchResults"></div>' +
          '</div>' +
        '</div>' +
        '<div class="topbar-right">' +
          '<button type="button" class="btn-icon" data-theme-toggle aria-label="Toggle theme" title="Toggle theme">' + (isDark ? ICONS.sun : ICONS.moon) + '</button>' +
          '<div class="profile-menu-wrapper" id="profileMenuWrap">' +
            '<button type="button" class="profile-trigger" id="profileMenuBtn" aria-expanded="false" aria-haspopup="true">' +
              '<span class="avatar avatar-sm avatar-indigo">' + escapeHtml(ownerInitials) + '</span>' +
              '<span class="profile-trigger-name">' + escapeHtml(ownerName.split(' ')[0]) + '</span>' +
              '<span class="profile-trigger-chevron">' + ICONS.chevronDown + '</span>' +
            '</button>' +
            '<div class="dropdown-menu" id="profileDropdown">' +
              '<div class="dropdown-header">' +
                '<div class="dropdown-header-name">' + escapeHtml(ownerName) + '</div>' +
                '<div class="dropdown-header-email">' + escapeHtml(ownerEmail) + '</div>' +
              '</div>' +
              '<a href="settings.html" class="dropdown-item">' + ICONS.settings + '<span>Settings</span></a>' +
              '<button type="button" class="dropdown-item danger" id="topbarLogoutBtn">' + ICONS.logout + '<span>Sign out</span></button>' +
            '</div>' +
          '</div>' +
        '</div>';

      // Sidebar toggles
      document.getElementById('mobileMenuBtn').addEventListener('click', function () {
        document.body.classList.toggle('sidebar-mobile-open');
      });
      document.getElementById('desktopCollapseBtn').addEventListener('click', function () {
        var collapsed = document.body.classList.toggle('sidebar-collapsed');
        saveUI({ sidebarCollapsed: collapsed });
        window.dispatchEvent(new Event('resize'));
      });

      // Theme buttons
      topbarEl.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
        btn.addEventListener('click', toggleTheme);
      });

      // Profile dropdown
      var profileBtn = document.getElementById('profileMenuBtn');
      var profileDropdown = document.getElementById('profileDropdown');
      profileBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = profileDropdown.classList.toggle('open');
        profileBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      document.getElementById('topbarLogoutBtn').addEventListener('click', logout);

      // Global search
      initGlobalSearch();

      // Close dropdowns on outside click (bind once)
      if (!shellGlobalBound) {
        shellGlobalBound = true;
        document.addEventListener('click', function (e) {
          if (!e.target.closest('#profileMenuWrap')) {
            var pd = document.getElementById('profileDropdown');
            var pb = document.getElementById('profileMenuBtn');
            if (pd) pd.classList.remove('open');
            if (pb) pb.setAttribute('aria-expanded', 'false');
          }
          if (!e.target.closest('#globalSearchWrap')) {
            var sr = document.getElementById('globalSearchResults');
            if (sr) sr.classList.remove('open');
          }
        });
      }
    }

    wireModalDismiss();
    return { session: session, data: data };
  }

  var globalSearchKbdBound = false;

  function initGlobalSearch() {
    var input = document.getElementById('globalSearchInput');
    var resultsEl = document.getElementById('globalSearchResults');
    if (!input || !resultsEl) return;

    function renderResults(query) {
      var q = String(query || '').trim().toLowerCase();
      if (!q) {
        resultsEl.classList.remove('open');
        resultsEl.innerHTML = '';
        return;
      }

      var data = readData();
      var clients = data.clients.filter(function (c) {
        return (c.name + ' ' + c.company + ' ' + c.email).toLowerCase().indexOf(q) !== -1;
      }).slice(0, 4);

      var projects = data.projects.filter(function (p) {
        var cName = getClientName(p.clientId, data);
        return (p.title + ' ' + cName + ' ' + p.status).toLowerCase().indexOf(q) !== -1;
      }).slice(0, 4);

      var payments = data.payments.filter(function (p) {
        var cName = getClientName(p.clientId, data);
        return (p.invoiceNumber + ' ' + p.description + ' ' + cName + ' ' + p.status).toLowerCase().indexOf(q) !== -1;
      }).slice(0, 4);

      var html = '';

      if (clients.length) {
        html += '<div class="search-group-title">Clients</div>';
        html += clients.map(function (c) {
          return (
            '<a class="search-result-item" href="client-details.html?id=' + encodeURIComponent(c.id) + '">' +
              '<div class="search-result-main">' +
                '<div class="search-result-title">' + escapeHtml(c.name) + '</div>' +
                '<div class="search-result-sub">' + escapeHtml(c.company || c.email) + '</div>' +
              '</div>' +
              '<span class="badge ' + statusBadgeClass(c.status) + '">' + escapeHtml(c.status) + '</span>' +
            '</a>'
          );
        }).join('');
      }

      if (projects.length) {
        html += '<div class="search-group-title">Projects</div>';
        html += projects.map(function (p) {
          return (
            '<a class="search-result-item" href="projects.html?search=' + encodeURIComponent(p.title) + '">' +
              '<div class="search-result-main">' +
                '<div class="search-result-title">' + escapeHtml(p.title) + '</div>' +
                '<div class="search-result-sub">' + escapeHtml(getClientName(p.clientId, data)) + ' · ' + formatCurrency(p.budget) + '</div>' +
              '</div>' +
              '<span class="badge ' + statusBadgeClass(p.status) + '">' + escapeHtml(p.status) + '</span>' +
            '</a>'
          );
        }).join('');
      }

      if (payments.length) {
        html += '<div class="search-group-title">Payments</div>';
        html += payments.map(function (p) {
          return (
            '<a class="search-result-item" href="payments.html?search=' + encodeURIComponent(p.invoiceNumber) + '">' +
              '<div class="search-result-main">' +
                '<div class="search-result-title">' + escapeHtml(p.invoiceNumber) + ' · ' + formatCurrency(p.amount) + '</div>' +
                '<div class="search-result-sub">' + escapeHtml(getClientName(p.clientId, data)) + ' · ' + escapeHtml(p.description || '') + '</div>' +
              '</div>' +
              '<span class="badge ' + statusBadgeClass(p.status) + '">' + escapeHtml(p.status) + '</span>' +
            '</a>'
          );
        }).join('');
      }

      if (!html) {
        html = '<div class="search-empty">No matches found for "' + escapeHtml(query) + '"</div>';
      }

      resultsEl.innerHTML = html;
      resultsEl.classList.add('open');
    }

    input.addEventListener('input', function () {
      renderResults(input.value);
    });
    input.addEventListener('focus', function () {
      if (input.value.trim()) renderResults(input.value);
    });

    // Keyboard shortcut "/" to focus global search (bind once)
    if (!globalSearchKbdBound) {
      globalSearchKbdBound = true;
      document.addEventListener('keydown', function (e) {
        var curInput = document.getElementById('globalSearchInput');
        if (!curInput) return;
        if (e.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName)) {
          e.preventDefault();
          curInput.focus();
        } else if (e.key === 'Escape' && document.activeElement === curInput) {
          var curResults = document.getElementById('globalSearchResults');
          if (curResults) curResults.classList.remove('open');
          curInput.blur();
        }
      });
    }
  }

  function refreshSidebarBadges() {
    var data = readData();
    var map = {
      'clients.html': data.clients.length,
      'projects.html': data.projects.length,
      'payments.html': data.payments.filter(function (p) { return p.status === 'Due'; }).length || ''
    };
    Object.keys(map).forEach(function (href) {
      var link = document.querySelector('.sidebar-nav a[href="' + href + '"]');
      if (!link) return;
      var badge = link.querySelector('.nav-badge');
      var val = map[href];
      if (val === '' || val === undefined) {
        if (badge) badge.remove();
      } else {
        if (!badge) {
          badge = document.createElement('span');
          badge.className = 'nav-badge';
          link.appendChild(badge);
        }
        badge.textContent = String(val);
      }
    });
  }

  function setFieldError(inputId, message) {
    var input = document.getElementById(inputId);
    if (!input) return;
    var group = input.closest('.form-group');
    input.classList.add('is-invalid');
    if (group) {
      group.classList.add('has-error');
      var err = group.querySelector('.form-error');
      if (err) err.textContent = message;
    }
  }

  function clearFormErrors(form) {
    if (!form) return;
    form.querySelectorAll('.is-invalid').forEach(function (el) { el.classList.remove('is-invalid'); });
    form.querySelectorAll('.has-error').forEach(function (el) { el.classList.remove('has-error'); });
  }

  /* ------------------------------------------------------------------------
     Public API
     ------------------------------------------------------------------------ */
  window.ClientFlow = {
    DATA_KEY: DATA_KEY,
    DEMO_ACCOUNT: DEMO_ACCOUNT,
    CURRENCY_SYMBOLS: CURRENCY_SYMBOLS,
    ICONS: ICONS,
    // Storage
    readData: readData,
    writeData: writeData,
    getSettings: getSettings,
    updateSettings: updateSettings,
    resetDemoData: resetDemoData,
    importData: importData,
    validateImportedData: validateImportedData,
    exportDataJSON: exportDataJSON,
    logActivity: logActivity,
    getClientById: getClientById,
    getClientName: getClientName,
    nextInvoiceNumber: nextInvoiceNumber,
    // Auth
    getSession: getSession,
    login: login,
    logout: logout,
    requireAuth: requireAuth,
    // Theme & UI
    getUI: getUI,
    applyTheme: applyTheme,
    toggleTheme: toggleTheme,
    initAppShell: initAppShell,
    refreshSidebarBadges: refreshSidebarBadges,
    // Helpers
    uid: uid,
    toISODate: toISODate,
    escapeHtml: escapeHtml,
    safeHref: safeHref,
    getInitials: getInitials,
    getAvatarColor: getAvatarColor,
    formatDate: formatDate,
    formatRelativeTime: formatRelativeTime,
    formatCurrency: formatCurrency,
    isOverdue: isOverdue,
    statusBadgeClass: statusBadgeClass,
    animateCounter: animateCounter,
    // Modals / Toasts / Validation
    showToast: showToast,
    openModal: openModal,
    closeModal: closeModal,
    confirmAction: confirmAction,
    setFieldError: setFieldError,
    clearFormErrors: clearFormErrors
  };
})(window);
