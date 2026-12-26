/* ==========================================================================
   ClientFlow — Clients Page Script
   Add, Edit, Delete, Search & Status Filter
   ========================================================================== */

(function () {
  'use strict';

  var CF = window.ClientFlow;
  var state = {
    search: '',
    status: 'All'
  };

  document.addEventListener('DOMContentLoaded', function () {
    var shell = CF.initAppShell('clients');
    if (!shell) return;

    var params = new URLSearchParams(window.location.search);
    if (params.get('status') && ['All', 'Active', 'Lead', 'Inactive'].indexOf(params.get('status')) !== -1) {
      state.status = params.get('status');
    }
    if (params.get('search')) {
      state.search = params.get('search');
      document.getElementById('clientSearchInput').value = state.search;
    }

    bindEvents();
    render();

    if (params.get('new') === '1') {
      openAddModal();
    }
  });

  function bindEvents() {
    document.getElementById('addClientBtn').addEventListener('click', openAddModal);

    var searchInput = document.getElementById('clientSearchInput');
    searchInput.addEventListener('input', function () {
      state.search = searchInput.value;
      renderTable();
    });

    var statusSelect = document.getElementById('clientStatusSelect');
    statusSelect.value = state.status;
    statusSelect.addEventListener('change', function () {
      state.status = statusSelect.value;
      render();
    });

    var form = document.getElementById('clientForm');
    form.addEventListener('submit', handleFormSubmit);
    form.querySelectorAll('.form-control').forEach(function (input) {
      ['input', 'change'].forEach(function (evt) {
        input.addEventListener(evt, function () {
          input.classList.remove('is-invalid');
          var grp = input.closest('.form-group');
          if (grp) grp.classList.remove('has-error');
        });
      });
    });
  }

  function render() {
    var data = CF.readData();
    renderChips(data.clients);
    document.getElementById('clientStatusSelect').value = state.status;
    renderTable(data);
    CF.refreshSidebarBadges();
  }

  function renderChips(clients) {
    var statuses = ['All', 'Active', 'Lead', 'Inactive'];
    var wrap = document.getElementById('clientStatusChips');
    wrap.innerHTML = statuses.map(function (st) {
      var count = st === 'All'
        ? clients.length
        : clients.filter(function (c) { return c.status === st; }).length;
      return (
        '<button type="button" class="chip' + (state.status === st ? ' active' : '') + '" data-chip-status="' + st + '" role="tab" aria-selected="' + (state.status === st) + '">' +
          '<span>' + st + '</span>' +
          '<span class="chip-count">' + count + '</span>' +
        '</button>'
      );
    }).join('');

    wrap.querySelectorAll('[data-chip-status]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.status = btn.getAttribute('data-chip-status');
        render();
      });
    });
  }

  function renderTable(dataOpt) {
    var data = dataOpt || CF.readData();
    var container = document.getElementById('clientsTableWrap');
    var q = state.search.trim().toLowerCase();

    var filtered = data.clients.filter(function (c) {
      if (state.status !== 'All' && c.status !== state.status) return false;
      if (!q) return true;
      return (c.name + ' ' + (c.company || '') + ' ' + (c.email || '') + ' ' + (c.phone || '')).toLowerCase().indexOf(q) !== -1;
    }).sort(function (a, b) {
      return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
    });

    if (data.clients.length === 0) {
      container.innerHTML =
        '<div class="empty-state">' +
          '<div class="empty-icon">' + CF.ICONS.clients + '</div>' +
          '<div class="empty-title">No clients yet</div>' +
          '<div class="empty-desc">Add your first client to start tracking projects, invoices, and notes in one place.</div>' +
          '<button type="button" class="btn btn-primary" id="emptyAddClientBtn">' + CF.ICONS.plus + '<span>Add Client</span></button>' +
        '</div>';
      document.getElementById('emptyAddClientBtn').addEventListener('click', openAddModal);
      return;
    }

    if (filtered.length === 0) {
      container.innerHTML =
        '<div class="empty-state">' +
          '<div class="empty-icon">' + CF.ICONS.search + '</div>' +
          '<div class="empty-title">No matching clients</div>' +
          '<div class="empty-desc">Try adjusting your search query or clearing the status filter.</div>' +
          '<button type="button" class="btn btn-secondary" id="clearClientFiltersBtn">Clear filters</button>' +
        '</div>';
      document.getElementById('clearClientFiltersBtn').addEventListener('click', function () {
        state.search = '';
        state.status = 'All';
        document.getElementById('clientSearchInput').value = '';
        render();
      });
      return;
    }

    var rowsHtml = filtered.map(function (c) {
      var projCount = data.projects.filter(function (p) { return p.clientId === c.id; }).length;
      var totalPaid = data.payments
        .filter(function (p) { return p.clientId === c.id && p.status === 'Paid'; })
        .reduce(function (s, p) { return s + (Number(p.amount) || 0); }, 0);
      var dueCount = data.payments.filter(function (p) { return p.clientId === c.id && p.status === 'Due'; }).length;

      return (
        '<tr>' +
          '<td class="card-head-cell" data-label="Client">' +
            '<a href="client-details.html?id=' + encodeURIComponent(c.id) + '" class="table-cell-primary" style="color:inherit;text-decoration:none;">' +
              '<span class="avatar ' + CF.getAvatarColor(c.id) + '">' + CF.escapeHtml(CF.getInitials(c.name)) + '</span>' +
              '<span style="min-width:0;">' +
                '<span class="table-primary-text">' + CF.escapeHtml(c.name) + '</span>' +
                '<span class="table-secondary-text">' + CF.escapeHtml(c.company || 'Independent') + '</span>' +
              '</span>' +
            '</a>' +
          '</td>' +
          '<td data-label="Contact">' +
            '<div>' +
              '<span class="table-primary-text" style="font-weight:500;font-size:0.86rem;">' + CF.escapeHtml(c.email) + '</span>' +
              '<span class="table-secondary-text">' + CF.escapeHtml(c.phone || '—') + '</span>' +
            '</div>' +
          '</td>' +
          '<td data-label="Status">' +
            '<span class="badge ' + CF.statusBadgeClass(c.status) + '">' + CF.escapeHtml(c.status) + '</span>' +
          '</td>' +
          '<td data-label="Projects" class="tabular-nums">' +
            '<span>' + projCount + ' project' + (projCount === 1 ? '' : 's') + '</span>' +
          '</td>' +
          '<td data-label="Total Paid" class="tabular-nums">' +
            '<div>' +
              '<strong style="color:var(--color-text);">' + CF.formatCurrency(totalPaid) + '</strong>' +
              (dueCount > 0 ? '<span class="table-secondary-text" style="color:var(--color-warning-text);">' + dueCount + ' due</span>' : '') +
            '</div>' +
          '</td>' +
          '<td data-label="" class="no-label text-right">' +
            '<div class="table-actions">' +
              '<a href="client-details.html?id=' + encodeURIComponent(c.id) + '" class="btn-icon btn-icon-sm" title="View details" aria-label="View ' + CF.escapeHtml(c.name) + '">' + CF.ICONS.eye + '</a>' +
              '<button type="button" class="btn-icon btn-icon-sm" data-edit-client="' + CF.escapeHtml(c.id) + '" title="Edit client" aria-label="Edit ' + CF.escapeHtml(c.name) + '">' + CF.ICONS.edit + '</button>' +
              '<button type="button" class="btn-icon btn-icon-sm btn-icon-danger" data-delete-client="' + CF.escapeHtml(c.id) + '" title="Delete client" aria-label="Delete ' + CF.escapeHtml(c.name) + '">' + CF.ICONS.trash + '</button>' +
            '</div>' +
          '</td>' +
        '</tr>'
      );
    }).join('');

    container.innerHTML =
      '<div class="table-wrapper">' +
        '<table class="data-table">' +
          '<thead><tr>' +
            '<th>Client</th>' +
            '<th>Contact</th>' +
            '<th>Status</th>' +
            '<th>Projects</th>' +
            '<th>Total Paid</th>' +
            '<th class="text-right">Actions</th>' +
          '</tr></thead>' +
          '<tbody>' + rowsHtml + '</tbody>' +
        '</table>' +
      '</div>';

    container.querySelectorAll('[data-edit-client]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openEditModal(btn.getAttribute('data-edit-client'));
      });
    });

    container.querySelectorAll('[data-delete-client]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        confirmDeleteClient(btn.getAttribute('data-delete-client'));
      });
    });
  }

  function openAddModal() {
    var form = document.getElementById('clientForm');
    form.reset();
    CF.clearFormErrors(form);
    document.getElementById('clientId').value = '';
    document.getElementById('clientStatus').value = 'Active';
    document.getElementById('clientModalTitle').textContent = 'Add Client';
    document.getElementById('saveClientBtn').textContent = 'Add Client';
    CF.openModal('clientModal');
  }

  function openEditModal(id) {
    var client = CF.getClientById(id);
    if (!client) return;
    var form = document.getElementById('clientForm');
    CF.clearFormErrors(form);
    document.getElementById('clientId').value = client.id;
    document.getElementById('clientName').value = client.name || '';
    document.getElementById('clientCompany').value = client.company || '';
    document.getElementById('clientEmail').value = client.email || '';
    document.getElementById('clientPhone').value = client.phone || '';
    document.getElementById('clientStatus').value = client.status || 'Active';
    document.getElementById('clientModalTitle').textContent = 'Edit Client';
    document.getElementById('saveClientBtn').textContent = 'Save Changes';
    CF.openModal('clientModal');
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    var form = e.target;
    CF.clearFormErrors(form);

    var id = document.getElementById('clientId').value.trim();
    var name = document.getElementById('clientName').value.trim();
    var company = document.getElementById('clientCompany').value.trim();
    var email = document.getElementById('clientEmail').value.trim();
    var phone = document.getElementById('clientPhone').value.trim();
    var status = document.getElementById('clientStatus').value;

    var hasError = false;
    if (!name) {
      CF.setFieldError('clientName', 'Please enter the client\'s full name.');
      hasError = true;
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      CF.setFieldError('clientEmail', 'Please enter a valid email address.');
      hasError = true;
    }
    if (!status) {
      CF.setFieldError('clientStatus', 'Please select a status.');
      hasError = true;
    }
    if (hasError) return;

    var data = CF.readData();
    if (id) {
      var existing = data.clients.find(function (c) { return c.id === id; });
      if (!existing) return;
      existing.name = name;
      existing.company = company;
      existing.email = email;
      existing.phone = phone;
      existing.status = status;
      CF.writeData(data);
      CF.logActivity('client', 'Updated client profile for ' + name);
      CF.showToast('Client Updated', name + ' has been saved.', 'success');
    } else {
      data.clients.unshift({
        id: CF.uid('cli'),
        name: name,
        company: company,
        email: email,
        phone: phone,
        status: status,
        createdAt: new Date().toISOString()
      });
      CF.writeData(data);
      CF.logActivity('client', 'Added new ' + status.toLowerCase() + ' ' + name + (company ? ' (' + company + ')' : ''));
      CF.showToast('Client Added', name + ' was added to your directory.', 'success');
    }

    CF.closeModal('clientModal');
    render();
  }

  function confirmDeleteClient(id) {
    var data = CF.readData();
    var client = data.clients.find(function (c) { return c.id === id; });
    if (!client) return;

    var pCount = data.projects.filter(function (p) { return p.clientId === id; }).length;
    var payCount = data.payments.filter(function (p) { return p.clientId === id; }).length;
    var noteCount = data.notes.filter(function (n) { return n.clientId === id; }).length;

    var details = [];
    if (pCount) details.push(pCount + ' project' + (pCount === 1 ? '' : 's'));
    if (payCount) details.push(payCount + ' payment' + (payCount === 1 ? '' : 's'));
    if (noteCount) details.push(noteCount + ' note' + (noteCount === 1 ? '' : 's'));

    var msg = 'Are you sure you want to delete ' + client.name + '?';
    if (details.length) {
      msg += ' This will also permanently remove ' + details.join(', ') + ' linked to this client.';
    }

    CF.confirmAction({
      title: 'Delete Client',
      message: msg,
      confirmText: 'Delete Client',
      onConfirm: function () {
        var fresh = CF.readData();
        fresh.clients = fresh.clients.filter(function (c) { return c.id !== id; });
        fresh.projects = fresh.projects.filter(function (p) { return p.clientId !== id; });
        fresh.payments = fresh.payments.filter(function (p) { return p.clientId !== id; });
        fresh.notes = fresh.notes.filter(function (n) { return n.clientId !== id; });
        CF.writeData(fresh);
        CF.logActivity('client', 'Deleted client ' + client.name);
        CF.showToast('Client Deleted', client.name + ' has been removed.', 'info');
        render();
      }
    });
  }
})();
