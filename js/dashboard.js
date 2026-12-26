/* ==========================================================================
   ClientFlow — Dashboard Page Script
   Animated KPIs, Interactive HiDPI Canvas Chart, Activity & Overview Lists
   ========================================================================== */

(function () {
  'use strict';

  var CF = window.ClientFlow;
  var chartState = {
    months: [],
    hoverIndex: -1,
    bars: [],
    progress: 0,
    animId: null
  };

  document.addEventListener('DOMContentLoaded', function () {
    var shell = CF.initAppShell('dashboard');
    if (!shell) return;

    renderGreeting(shell.data.settings, shell.session);
    renderDashboard();

    // Redraw chart on resize or theme switch
    var resizeTimer = null;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        drawRevenueChart(1);
      }, 60);
    });
    window.addEventListener('clientflow:themechange', function () {
      drawRevenueChart(1);
    });

    setupChartInteractions();
  });

  function renderGreeting(settings, session) {
    var hour = new Date().getHours();
    var salutation = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
    var firstName = String(settings.ownerName || session.name || 'Alex').split(' ')[0];
    document.getElementById('dashboardGreeting').textContent = salutation + ', ' + firstName;

    var todayLabel = new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
    document.getElementById('dashboardDate').textContent = todayLabel + ' · Workspace overview';
  }

  function renderDashboard() {
    var data = CF.readData();
    renderKPIs(data);
    chartState.months = computeMonthlySeries(data.payments);
    animateChart();
    renderActivity(data.activity);
    renderUpcomingDeadlines(data);
    renderPendingInvoices(data);
    CF.refreshSidebarBadges();
  }

  /* ------------------------------------------------------------------------
     KPI Cards
     ------------------------------------------------------------------------ */
  function renderKPIs(data) {
    var totalClients = data.clients.length;
    var activeClients = data.clients.filter(function (c) { return c.status === 'Active'; }).length;
    var leadClients = data.clients.filter(function (c) { return c.status === 'Lead'; }).length;

    var activeProjectsList = data.projects.filter(function (p) {
      return p.status !== 'Completed' && p.status !== 'On Hold';
    });
    var overdueProjects = activeProjectsList.filter(function (p) { return CF.isOverdue(p.deadline); }).length;

    var duePayments = data.payments.filter(function (p) { return p.status === 'Due'; });
    var pendingAmount = duePayments.reduce(function (sum, p) { return sum + (Number(p.amount) || 0); }, 0);

    var now = new Date();
    var curKey = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');
    var prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    var prevKey = prevDate.getFullYear() + '-' + String(prevDate.getMonth() + 1).padStart(2, '0');

    var thisMonthRev = data.payments
      .filter(function (p) { return p.status === 'Paid' && String(p.date || '').slice(0, 7) === curKey; })
      .reduce(function (sum, p) { return sum + (Number(p.amount) || 0); }, 0);

    var lastMonthRev = data.payments
      .filter(function (p) { return p.status === 'Paid' && String(p.date || '').slice(0, 7) === prevKey; })
      .reduce(function (sum, p) { return sum + (Number(p.amount) || 0); }, 0);

    CF.animateCounter(document.getElementById('kpiTotalClients'), totalClients);
    document.getElementById('kpiClientsMeta').innerHTML =
      '<span class="kpi-pill kpi-pill-up">' + activeClients + ' Active</span>' +
      '<span>' + leadClients + ' Lead' + (leadClients === 1 ? '' : 's') + '</span>';

    CF.animateCounter(document.getElementById('kpiActiveProjects'), activeProjectsList.length);
    document.getElementById('kpiProjectsMeta').innerHTML = overdueProjects > 0
      ? '<span class="kpi-pill" style="background:var(--color-danger-bg);color:var(--color-danger-text);">' + overdueProjects + ' Overdue</span><span>needs attention</span>'
      : '<span class="kpi-pill kpi-pill-info">On Track</span><span>' + data.projects.length + ' total projects</span>';

    CF.animateCounter(document.getElementById('kpiPendingPayments'), pendingAmount, { currency: true });
    document.getElementById('kpiPendingMeta').innerHTML = duePayments.length > 0
      ? '<span class="kpi-pill kpi-pill-warn">' + duePayments.length + ' Due</span><span>awaiting settlement</span>'
      : '<span class="kpi-pill kpi-pill-up">All Clear</span><span>no open invoices</span>';

    CF.animateCounter(document.getElementById('kpiMonthlyRevenue'), thisMonthRev, { currency: true });
    var deltaHtml = '';
    if (lastMonthRev > 0) {
      var pct = Math.round(((thisMonthRev - lastMonthRev) / lastMonthRev) * 100);
      var positive = pct >= 0;
      deltaHtml = '<span class="kpi-pill ' + (positive ? 'kpi-pill-up' : 'kpi-pill-warn') + '">' +
        (positive ? '+' : '') + pct + '%</span><span>vs last month</span>';
    } else {
      deltaHtml = '<span class="kpi-pill kpi-pill-up">This month</span><span>paid invoices</span>';
    }
    document.getElementById('kpiRevenueMeta').innerHTML = deltaHtml;
  }

  /* ------------------------------------------------------------------------
     Monthly Revenue Canvas Chart (Last 6 Months: Paid vs. Due)
     ------------------------------------------------------------------------ */
  function computeMonthlySeries(payments) {
    var now = new Date();
    var series = [];
    for (var i = 5; i >= 0; i--) {
      var d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      var key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
      var label = d.toLocaleDateString('en-US', { month: 'short' });
      var fullLabel = d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      var paid = 0;
      var due = 0;
      payments.forEach(function (p) {
        if (String(p.date || '').slice(0, 7) === key) {
          var amt = Number(p.amount) || 0;
          if (p.status === 'Paid') paid += amt;
          else due += amt;
        }
      });
      series.push({ key: key, label: label, fullLabel: fullLabel, paid: paid, due: due });
    }
    return series;
  }

  function animateChart() {
    if (chartState.animId) cancelAnimationFrame(chartState.animId);
    var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      drawRevenueChart(1);
      return;
    }

    var start = null;
    var duration = 620;
    function frame(ts) {
      if (!start) start = ts;
      var t = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - t, 3);
      drawRevenueChart(eased);
      if (t < 1) {
        chartState.animId = requestAnimationFrame(frame);
      }
    }
    chartState.animId = requestAnimationFrame(frame);
  }

  function drawRoundedTopRect(ctx, x, y, w, h, r) {
    if (h <= 0) return;
    var radius = Math.min(r, w / 2, h);
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
  }

  function drawRevenueChart(progress) {
    var canvas = document.getElementById('revenueChart');
    var container = document.getElementById('revenueChartContainer');
    if (!canvas || !container) return;

    var rect = container.getBoundingClientRect();
    var width = Math.max(260, Math.floor(rect.width));
    var height = Math.max(220, Math.floor(rect.height));
    var dpr = window.devicePixelRatio || 1;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';

    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    var styles = getComputedStyle(document.documentElement);
    var gridColor = styles.getPropertyValue('--chart-grid').trim() || '#e2e8f0';
    var labelColor = styles.getPropertyValue('--chart-label').trim() || '#64748b';
    var paidColor = styles.getPropertyValue('--chart-paid').trim() || '#4f46e5';
    var paidHover = styles.getPropertyValue('--chart-paid-hover').trim() || '#4338ca';
    var dueColor = styles.getPropertyValue('--chart-due').trim() || '#f59e0b';
    var dueHover = styles.getPropertyValue('--chart-due-hover').trim() || '#d97706';
    var hoverBand = styles.getPropertyValue('--color-primary-soft').trim() || 'rgba(79,70,229,0.08)';
    var sym = CF.CURRENCY_SYMBOLS[CF.getSettings().currency || 'USD'] || '$';

    var pad = { top: 18, right: 16, bottom: 34, left: 54 };
    var plotW = width - pad.left - pad.right;
    var plotH = height - pad.top - pad.bottom;

    var months = chartState.months;
    var maxVal = 0;
    months.forEach(function (m) {
      if (m.paid > maxVal) maxVal = m.paid;
      if (m.due > maxVal) maxVal = m.due;
    });
    if (maxVal === 0) maxVal = 1000;
    // Nice rounded ceiling
    var niceStep = Math.ceil(maxVal / 4 / 500) * 500;
    if (niceStep < 250) niceStep = 250;
    var yMax = niceStep * 4;

    // Horizontal grid lines + Y-axis labels
    ctx.font = '500 11.5px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'right';

    for (var g = 0; g <= 4; g++) {
      var val = niceStep * g;
      var y = pad.top + plotH - (plotH * g) / 4;
      ctx.strokeStyle = gridColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      if (g > 0) ctx.setLineDash([4, 4]);
      else ctx.setLineDash([]);
      ctx.moveTo(pad.left, Math.round(y) + 0.5);
      ctx.lineTo(width - pad.right, Math.round(y) + 0.5);
      ctx.stroke();
      ctx.setLineDash([]);

      var labelText = val >= 1000 ? sym + (val / 1000).toFixed(val % 1000 === 0 ? 0 : 1) + 'k' : sym + val;
      ctx.fillStyle = labelColor;
      ctx.fillText(labelText, pad.left - 10, y);
    }

    // Bars
    var groupW = plotW / months.length;
    var barGap = 5;
    var barW = Math.min(24, Math.max(10, (groupW * 0.62 - barGap) / 2));
    chartState.bars = [];

    months.forEach(function (m, i) {
      var cx = pad.left + groupW * i + groupW / 2;
      var isHover = i === chartState.hoverIndex;

      if (isHover) {
        ctx.fillStyle = hoverBand;
        ctx.beginPath();
        ctx.roundRect
          ? ctx.roundRect(pad.left + groupW * i + 4, pad.top - 4, groupW - 8, plotH + 8, 8)
          : ctx.rect(pad.left + groupW * i + 4, pad.top - 4, groupW - 8, plotH + 8);
        ctx.fill();
      }

      var paidH = ((m.paid / yMax) * plotH) * progress;
      var dueH = ((m.due / yMax) * plotH) * progress;

      // Center pair nicely (if due is 0, keep Paid aligned in pair slot)
      var totalPairW = barW * 2 + barGap;
      var leftX = cx - totalPairW / 2;

      ctx.fillStyle = isHover ? paidHover : paidColor;
      drawRoundedTopRect(ctx, leftX, pad.top + plotH - paidH, barW, paidH, 5);

      ctx.fillStyle = isHover ? dueHover : dueColor;
      drawRoundedTopRect(ctx, leftX + barW + barGap, pad.top + plotH - dueH, barW, dueH, 5);

      // X-axis label
      ctx.fillStyle = isHover ? (styles.getPropertyValue('--color-text').trim() || '#0f172a') : labelColor;
      ctx.font = (isHover ? '600' : '500') + ' 12px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(m.label, cx, pad.top + plotH + 10);

      chartState.bars.push({
        index: i,
        xStart: pad.left + groupW * i,
        xEnd: pad.left + groupW * (i + 1),
        cx: cx,
        topY: pad.top + plotH - Math.max(paidH, dueH)
      });
    });

    chartState.progress = progress;
  }

  function setupChartInteractions() {
    var canvas = document.getElementById('revenueChart');
    var tooltip = document.getElementById('chartTooltip');
    if (!canvas || !tooltip) return;

    canvas.addEventListener('mousemove', function (e) {
      var rect = canvas.getBoundingClientRect();
      var x = e.clientX - rect.left;
      var found = -1;
      for (var i = 0; i < chartState.bars.length; i++) {
        if (x >= chartState.bars[i].xStart && x <= chartState.bars[i].xEnd) {
          found = i;
          break;
        }
      }

      if (found !== chartState.hoverIndex) {
        chartState.hoverIndex = found;
        drawRevenueChart(chartState.progress || 1);
      }

      if (found >= 0) {
        var m = chartState.months[found];
        var barInfo = chartState.bars[found];
        tooltip.innerHTML =
          '<div class="chart-tooltip-title">' + CF.escapeHtml(m.fullLabel) + '</div>' +
          '<div class="chart-tooltip-row">' +
            '<span class="chart-tooltip-label"><span class="legend-dot" style="background:var(--chart-paid)"></span>Paid</span>' +
            '<strong>' + CF.formatCurrency(m.paid) + '</strong>' +
          '</div>' +
          '<div class="chart-tooltip-row">' +
            '<span class="chart-tooltip-label"><span class="legend-dot" style="background:var(--chart-due)"></span>Due</span>' +
            '<strong>' + CF.formatCurrency(m.due) + '</strong>' +
          '</div>';
        var clampedX = Math.max(82, Math.min(rect.width - 82, barInfo.cx));
        var topPos = Math.max(66, barInfo.topY - 6);
        tooltip.style.left = clampedX + 'px';
        tooltip.style.top = topPos + 'px';
        tooltip.classList.add('visible');
      } else {
        tooltip.classList.remove('visible');
      }
    });

    canvas.addEventListener('mouseleave', function () {
      chartState.hoverIndex = -1;
      tooltip.classList.remove('visible');
      drawRevenueChart(chartState.progress || 1);
    });
  }

  /* ------------------------------------------------------------------------
     Recent Activity
     ------------------------------------------------------------------------ */
  function renderActivity(activity) {
    var container = document.getElementById('recentActivityList');
    if (!container) return;

    var items = (activity || []).slice(0, 6);
    if (items.length === 0) {
      container.innerHTML =
        '<div class="empty-state empty-state-compact">' +
          '<div class="empty-icon">' + CF.ICONS.clock + '</div>' +
          '<div class="empty-title">No recent activity</div>' +
          '<div class="empty-desc">Actions you take on clients, projects, and payments will show up here.</div>' +
        '</div>';
      return;
    }

    var meta = {
      payment: { icon: CF.ICONS.dollar, bg: 'var(--color-success-bg)', color: 'var(--color-success)' },
      client: { icon: CF.ICONS.clients, bg: 'var(--color-primary-soft)', color: 'var(--color-primary)' },
      project: { icon: CF.ICONS.projects, bg: 'var(--color-warning-bg)', color: 'var(--color-warning)' },
      note: { icon: CF.ICONS.note, bg: 'var(--color-info-bg)', color: 'var(--color-info)' },
      settings: { icon: CF.ICONS.settings, bg: 'var(--color-bg-subtle)', color: 'var(--color-text-muted)' }
    };

    container.innerHTML = '<div class="activity-list">' + items.map(function (item) {
      var style = meta[item.type] || meta.settings;
      return (
        '<div class="activity-item">' +
          '<span class="activity-icon" style="background:' + style.bg + ';color:' + style.color + ';">' + style.icon + '</span>' +
          '<div class="activity-body">' +
            '<div class="activity-text">' + CF.escapeHtml(item.message) + '</div>' +
            '<div class="activity-time">' + CF.escapeHtml(CF.formatRelativeTime(item.createdAt)) + '</div>' +
          '</div>' +
        '</div>'
      );
    }).join('') + '</div>';
  }

  /* ------------------------------------------------------------------------
     Upcoming Deadlines
     ------------------------------------------------------------------------ */
  function renderUpcomingDeadlines(data) {
    var container = document.getElementById('upcomingDeadlinesList');
    if (!container) return;

    var upcoming = data.projects
      .filter(function (p) { return p.status !== 'Completed' && p.status !== 'On Hold'; })
      .sort(function (a, b) { return String(a.deadline || '').localeCompare(String(b.deadline || '')); })
      .slice(0, 4);

    if (upcoming.length === 0) {
      container.innerHTML =
        '<div class="empty-state empty-state-compact">' +
          '<div class="empty-icon">' + CF.ICONS.calendar + '</div>' +
          '<div class="empty-title">No active deadlines</div>' +
          '<div class="empty-desc">All projects are completed or on hold.</div>' +
        '</div>';
      return;
    }

    container.innerHTML = '<div class="overview-list">' + upcoming.map(function (p) {
      var overdue = CF.isOverdue(p.deadline);
      var badgeClass = overdue ? 'badge-danger' : CF.statusBadgeClass(p.status);
      var badgeLabel = overdue ? 'Overdue' : p.status;
      return (
        '<a href="projects.html?search=' + encodeURIComponent(p.title) + '" class="overview-item">' +
          '<div class="overview-item-main">' +
            '<div class="overview-item-title">' + CF.escapeHtml(p.title) + '</div>' +
            '<div class="overview-item-sub">' + CF.escapeHtml(CF.getClientName(p.clientId, data)) + ' · Due ' + CF.escapeHtml(CF.formatDate(p.deadline)) + '</div>' +
          '</div>' +
          '<div class="overview-item-right">' +
            '<span class="overview-amount">' + CF.formatCurrency(p.budget) + '</span>' +
            '<span class="badge ' + badgeClass + '">' + CF.escapeHtml(badgeLabel) + '</span>' +
          '</div>' +
        '</a>'
      );
    }).join('') + '</div>';
  }

  /* ------------------------------------------------------------------------
     Pending Invoices (with Quick Mark Paid)
     ------------------------------------------------------------------------ */
  function renderPendingInvoices(data) {
    var container = document.getElementById('pendingInvoicesList');
    if (!container) return;

    var due = data.payments
      .filter(function (p) { return p.status === 'Due'; })
      .sort(function (a, b) { return String(a.date || '').localeCompare(String(b.date || '')); })
      .slice(0, 4);

    if (due.length === 0) {
      container.innerHTML =
        '<div class="empty-state empty-state-compact">' +
          '<div class="empty-icon" style="background:var(--color-success-bg);color:var(--color-success);">' + CF.ICONS.checkCircle + '</div>' +
          '<div class="empty-title">All caught up!</div>' +
          '<div class="empty-desc">Every invoice has been paid. Great work!</div>' +
        '</div>';
      return;
    }

    container.innerHTML = '<div class="overview-list">' + due.map(function (p) {
      return (
        '<div class="overview-item">' +
          '<div class="overview-item-main">' +
            '<div class="overview-item-title">' + CF.escapeHtml(p.invoiceNumber) + ' · ' + CF.escapeHtml(CF.getClientName(p.clientId, data)) + '</div>' +
            '<div class="overview-item-sub">' + CF.escapeHtml(p.description || 'Invoice payment') + ' · ' + CF.escapeHtml(CF.formatDate(p.date)) + '</div>' +
          '</div>' +
          '<div class="overview-item-right">' +
            '<span class="overview-amount">' + CF.formatCurrency(p.amount) + '</span>' +
            '<button type="button" class="btn btn-secondary btn-sm" data-mark-paid="' + CF.escapeHtml(p.id) + '" style="height:28px;font-size:0.75rem;padding:0 10px;">Mark Paid</button>' +
          '</div>' +
        '</div>'
      );
    }).join('') + '</div>';

    container.querySelectorAll('[data-mark-paid]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-mark-paid');
        var fresh = CF.readData();
        var pay = fresh.payments.find(function (item) { return item.id === id; });
        if (!pay) return;
        pay.status = 'Paid';
        CF.writeData(fresh);
        CF.logActivity('payment', 'Marked invoice ' + pay.invoiceNumber + ' (' + CF.formatCurrency(pay.amount) + ') as Paid');
        CF.showToast('Invoice Paid', pay.invoiceNumber + ' marked as paid.', 'success');
        renderDashboard();
      });
    });
  }
})();
