/* ==========================================================================
   ClientFlow — Payments Page Script
   Invoices CRUD, Paid/Due Toggle, Filters & Printable Invoice Preview
   ========================================================================== */

(function () {
  'use strict';

  var CF = window.ClientFlow;
  var state = {
    search: '',
    status: 'All',
    clientId: 'All'
  };

  document.addEventListener('DOMContentLoaded', function () {
    var shell = CF.initAppShell('payments');
    if (!shell) return;

    var params = new URLSearchParams(window.location.search);
    if (params.get('search')) {
      state.search = params.get('search');
      document.getElementById('paymentSearchInput').value = state.search;
    }

    bindEvents();
    render();

    if (params.get('new') === '1') {
      openAddModal();
    } else if (params.get('invoice')) {
      openInvoiceModal(params.get('invoice'));
    }
  });

  function bindEvents() {
    document.getElementById('addPaymentBtn').addEventListener('click', openAddModal);

    document.getElementById('paymentSearchInput').addEventListener('input', function (e) {
      state.search = e.target.value;
      renderTable();
    });

    document.getElementById('paymentStatusFilter').addEventListener('change', function (e) {
      state.status = e.target.value;
      renderTable();
    });

    document.getElementById('paymentClientFilter').addEventListener('change', function (e) {
      state.clientId = e.target.value;
      renderTable();
    });

    document.getElementById('paymentClient').addEventListener('change', function (e) {
      populateProjectSelect(e.target.value, '');
    });

    document.getElementById('printInvoiceBtn').addEventListener('click', function () {
      var modal = document.getElementById('invoiceModal');
      modal.classList.add('print-active');
      window.print();
    });

    var form = document.getElementById('paymentForm');
    form.addEventListener('submit', handleFormSubmit);
    form.querySelectorAll('.form-control').forEach(function (el) {
      ['input', 'change'].forEach(function (evt) {
        el.addEventListener(evt, function () {
          el.classList.remove('is-invalid');
          var grp = el.closest('.form-group');
          if (grp) grp.classList.remove('has-error');
        });
      });
    });
  }

  function render() {
    var data = CF.readData();
    renderStats(data.payments);
    populateClientFilter(data.clients);
    renderTable(data);
    CF.refreshSidebarBadges();
  }

  function renderStats(payments) {
    var paidList = payments.filter(function (p) { return p.status === 'Paid'; });
    var dueList = payments.filter(function (p) { return p.status === 'Due'; });
    var collected = paidList.reduce(function (s, p) { return s + (Number(p.amount) || 0); }, 0);
    var pending = dueList.reduce(function (s, p) { return s + (Number(p.amount) || 0); }, 0);

    document.getElementById('paymentStatsGrid').innerHTML =
      '<div class="card mini-stat-card">' +
        '<div class="mini-stat-label">Total Collected</div>' +
        '<div class="mini-stat-value" style="color:var(--color-success-text);">' + CF.formatCurrency(collected) + '</div>' +
      '</div>' +
      '<div class="card mini-stat-card">' +
        '<div class="mini-stat-label">Pending Due</div>' +
        '<div class="mini-stat-value" style="color:' + (pending > 0 ? 'var(--color-warning-text)' : 'var(--color-text)') + ';">' + CF.formatCurrency(pending) + '</div>' +
      '</div>' +
      '<div class="card mini-stat-card">' +
        '<div class="mini-stat-label">Paid Invoices</div>' +
        '<div class="mini-stat-value">' + paidList.length + '</div>' +
      '</div>' +
      '<div class="card mini-stat-card">' +
        '<div class="mini-stat-label">Due Invoices</div>' +
        '<div class="mini-stat-value" style="color:' + (dueList.length > 0 ? 'var(--color-danger-text)' : 'var(--color-text)') + ';">' + dueList.length + '</div>' +
      '</div>';
  }

  function populateClientFilter(clients) {
    var sel = document.getElementById('paymentClientFilter');
    sel.innerHTML = '<option value="All">All Clients</option>' +
      clients.map(function (c) {
        return '<option value="' + CF.escapeHtml(c.id) + '"' + (state.clientId === c.id ? ' selected' : '') + '>' + CF.escapeHtml(c.name) + '</option>';
      }).join('');
  }

  function populateClientSelect(selectedId) {
    var clients = CF.readData().clients;
    var sel = document.getElementById('paymentClient');
    if (clients.length === 0) {
      sel.innerHTML = '<option value="">No clients yet — add a client first</option>';
      return;
    }
    sel.innerHTML = '<option value="">Select a client...</option>' +
      clients.map(function (c) {
        return '<option value="' + CF.escapeHtml(c.id) + '"' + (selectedId === c.id ? ' selected' : '') + '>' +
          CF.escapeHtml(c.name) + (c.company ? ' (' + CF.escapeHtml(c.company) + ')' : '') +
        '</option>';
      }).join('');
  }

  function populateProjectSelect(clientId, selectedProjId) {
    var projects = CF.readData().projects.filter(function (p) {
      return !clientId || p.clientId === clientId;
    });
    var sel = document.getElementById('paymentProject');
    sel.innerHTML = '<option value="">No specific project</option>' +
      projects.map(function (p) {
        return '<option value="' + CF.escapeHtml(p.id) + '"' + (selectedProjId === p.id ? ' selected' : '') + '>' + CF.escapeHtml(p.title) + '</option>';
      }).join('');
  }

  function renderTable(dataOpt) {
    var data = dataOpt || CF.readData();
    var container = document.getElementById('paymentsTableWrap');
    var q = state.search.trim().toLowerCase();

    var filtered = data.payments.filter(function (p) {
      if (state.status !== 'All' && p.status !== state.status) return false;
      if (state.clientId !== 'All' && p.clientId !== state.clientId) return false;
      if (!q) return true;
      var clientName = CF.getClientName(p.clientId, data);
      return (p.invoiceNumber + ' ' + clientName + ' ' + (p.description || '') + ' ' + p.status).toLowerCase().indexOf(q) !== -1;
    }).sort(function (a, b) {
      return String(b.date || '').localeCompare(String(a.date || ''));
    });

    if (data.payments.length === 0) {
      container.innerHTML =
        '<div class="empty-state">' +
          '<div class="empty-icon">' + CF.ICONS.payments + '</div>' +
          '<div class="empty-title">No invoices yet</div>' +
          '<div class="empty-desc">Create your first invoice to record client payments and print professional receipts.</div>' +
          '<button type="button" class="btn btn-primary" id="emptyAddPayBtn">' + CF.ICONS.plus + '<span>New Invoice</span></button>' +
        '</div>';
      document.getElementById('emptyAddPayBtn').addEventListener('click', openAddModal);
      return;
    }

    if (filtered.length === 0) {
      container.innerHTML =
        '<div class="empty-state">' +
          '<div class="empty-icon">' + CF.ICONS.search + '</div>' +
          '<div class="empty-title">No matching invoices</div>' +
          '<div class="empty-desc">Try clearing your search or status filter.</div>' +
          '<button type="button" class="btn btn-secondary" id="clearPayFiltersBtn">Clear filters</button>' +
        '</div>';
      document.getElementById('clearPayFiltersBtn').addEventListener('click', function () {
        state.search = '';
        state.status = 'All';
        state.clientId = 'All';
        document.getElementById('paymentSearchInput').value = '';
        document.getElementById('paymentStatusFilter').value = 'All';
        document.getElementById('paymentClientFilter').value = 'All';
        renderTable();
      });
      return;
    }

    var rows = filtered.map(function (p) {
      var client = data.clients.find(function (c) { return c.id === p.clientId; });
      var proj = data.projects.find(function (pr) { return pr.id === p.projectId; });
      return (
        '<tr>' +
          '<td class="card-head-cell" data-label="Invoice">' +
            '<span class="table-primary-text" style="font-family:var(--font-mono);font-size:0.86rem;">' + CF.escapeHtml(p.invoiceNumber) + '</span>' +
            '<span class="table-secondary-text">' + CF.escapeHtml(p.description || (proj ? proj.title : 'Service invoice')) + '</span>' +
          '</td>' +
          '<td data-label="Client">' +
            '<div>' +
              (client
                ? '<a href="client-details.html?id=' + encodeURIComponent(client.id) + '" class="table-primary-text" style="font-weight:500;color:var(--color-primary);">' + CF.escapeHtml(client.name) + '</a>'
                : '<span class="table-secondary-text">Unknown Client</span>') +
              (proj ? '<span class="table-secondary-text">' + CF.escapeHtml(proj.title) + '</span>' : '') +
            '</div>' +
          '</td>' +
          '<td data-label="Date">' + CF.escapeHtml(CF.formatDate(p.date)) + '</td>' +
          '<td data-label="Amount" class="tabular-nums">' +
            '<strong style="color:var(--color-text);">' + CF.formatCurrency(p.amount) + '</strong>' +
          '</td>' +
          '<td data-label="Status">' +
            '<span class="badge ' + CF.statusBadgeClass(p.status) + '">' + CF.escapeHtml(p.status) + '</span>' +
          '</td>' +
          '<td data-label="" class="no-label text-right">' +
            '<div class="table-actions">' +
              '<button type="button" class="btn btn-secondary btn-sm" data-toggle-status="' + CF.escapeHtml(p.id) + '" style="height:30px;font-size:0.75rem;padding:0 10px;">' +
                (p.status === 'Paid' ? 'Mark Due' : 'Mark Paid') +
              '</button>' +
              '<button type="button" class="btn-icon btn-icon-sm" data-print-invoice="' + CF.escapeHtml(p.id) + '" title="Printable invoice" aria-label="Print ' + CF.escapeHtml(p.invoiceNumber) + '">' + CF.ICONS.printer + '</button>' +
              '<button type="button" class="btn-icon btn-icon-sm" data-edit-payment="' + CF.escapeHtml(p.id) + '" title="Edit invoice" aria-label="Edit ' + CF.escapeHtml(p.invoiceNumber) + '">' + CF.ICONS.edit + '</button>' +
              '<button type="button" class="btn-icon btn-icon-sm btn-icon-danger" data-delete-payment="' + CF.escapeHtml(p.id) + '" title="Delete invoice" aria-label="Delete ' + CF.escapeHtml(p.invoiceNumber) + '">' + CF.ICONS.trash + '</button>' +
            '</div>' +
          '</td>' +
        '</tr>'
      );
    }).join('');

    container.innerHTML =
      '<div class="table-wrapper">' +
        '<table class="data-table">' +
          '<thead><tr>' +
            '<th>Invoice</th>' +
            '<th>Client</th>' +
            '<th>Date</th>' +
            '<th>Amount</th>' +
            '<th>Status</th>' +
            '<th class="text-right">Actions</th>' +
          '</tr></thead>' +
          '<tbody>' + rows + '</tbody>' +
        '</table>' +
      '</div>';

    container.querySelectorAll('[data-toggle-status]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        toggleStatus(btn.getAttribute('data-toggle-status'));
      });
    });

    container.querySelectorAll('[data-print-invoice]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openInvoiceModal(btn.getAttribute('data-print-invoice'));
      });
    });

    container.querySelectorAll('[data-edit-payment]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openEditModal(btn.getAttribute('data-edit-payment'));
      });
    });

    container.querySelectorAll('[data-delete-payment]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        confirmDeletePayment(btn.getAttribute('data-delete-payment'));
      });
    });
  }

  function toggleStatus(id) {
    var data = CF.readData();
    var pay = data.payments.find(function (p) { return p.id === id; });
    if (!pay) return;
    pay.status = pay.status === 'Paid' ? 'Due' : 'Paid';
    CF.writeData(data);
    CF.logActivity('payment', 'Marked invoice ' + pay.invoiceNumber + ' (' + CF.formatCurrency(pay.amount) + ') as ' + pay.status);
    CF.showToast('Status Updated', pay.invoiceNumber + ' is now ' + pay.status + '.', 'success');
    render();
  }

  function openAddModal() {
    var form = document.getElementById('paymentForm');
    form.reset();
    CF.clearFormErrors(form);
    document.getElementById('paymentId').value = '';
    document.getElementById('paymentInvoice').value = CF.nextInvoiceNumber();
    document.getElementById('paymentStatus').value = 'Due';
    document.getElementById('paymentDate').value = CF.toISODate(new Date());
    populateClientSelect('');
    populateProjectSelect('', '');
    document.getElementById('paymentModalTitle').textContent = 'New Invoice';
    document.getElementById('savePaymentBtn').textContent = 'Create Invoice';
    CF.openModal('paymentModal');
  }

  function openEditModal(id) {
    var data = CF.readData();
    var pay = data.payments.find(function (p) { return p.id === id; });
    if (!pay) return;

    var form = document.getElementById('paymentForm');
    CF.clearFormErrors(form);
    document.getElementById('paymentId').value = pay.id;
    document.getElementById('paymentInvoice').value = pay.invoiceNumber || '';
    document.getElementById('paymentStatus').value = pay.status || 'Due';
    document.getElementById('paymentAmount').value = pay.amount != null ? pay.amount : '';
    document.getElementById('paymentDate').value = pay.date || '';
    document.getElementById('paymentDesc').value = pay.description || '';
    populateClientSelect(pay.clientId);
    populateProjectSelect(pay.clientId, pay.projectId || '');
    document.getElementById('paymentModalTitle').textContent = 'Edit Invoice';
    document.getElementById('savePaymentBtn').textContent = 'Save Changes';
    CF.openModal('paymentModal');
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    var form = e.target;
    CF.clearFormErrors(form);

    var id = document.getElementById('paymentId').value.trim();
    var invoiceNumber = document.getElementById('paymentInvoice').value.trim();
    var status = document.getElementById('paymentStatus').value;
    var clientId = document.getElementById('paymentClient').value;
    var projectId = document.getElementById('paymentProject').value;
    var amount = parseFloat(document.getElementById('paymentAmount').value);
    var date = document.getElementById('paymentDate').value;
    var description = document.getElementById('paymentDesc').value.trim();

    var bad = false;
    if (!invoiceNumber) { CF.setFieldError('paymentInvoice', 'Invoice number is required.'); bad = true; }
    if (!clientId) { CF.setFieldError('paymentClient', 'Please select a client.'); bad = true; }
    if (isNaN(amount) || amount <= 0) { CF.setFieldError('paymentAmount', 'Enter an amount greater than 0.'); bad = true; }
    if (!date) { CF.setFieldError('paymentDate', 'Please select an invoice date.'); bad = true; }
    if (bad) return;

    var data = CF.readData();
    var clientName = CF.getClientName(clientId, data);

    if (id) {
      var existing = data.payments.find(function (p) { return p.id === id; });
      if (!existing) return;
      existing.invoiceNumber = invoiceNumber;
      existing.status = status;
      existing.clientId = clientId;
      existing.projectId = projectId || '';
      existing.amount = amount;
      existing.date = date;
      existing.description = description || 'Client services';
      CF.writeData(data);
      CF.logActivity('payment', 'Updated invoice ' + invoiceNumber + ' (' + CF.formatCurrency(amount) + ')');
      CF.showToast('Invoice Updated', invoiceNumber + ' saved.', 'success');
    } else {
      data.payments.unshift({
        id: CF.uid('pay'),
        invoiceNumber: invoiceNumber,
        clientId: clientId,
        projectId: projectId || '',
        amount: amount,
        date: date,
        status: status,
        description: description || 'Client services',
        createdAt: new Date().toISOString()
      });
      CF.writeData(data);
      CF.logActivity('payment', 'Issued invoice ' + invoiceNumber + ' (' + CF.formatCurrency(amount) + ') to ' + clientName);
      CF.showToast('Invoice Created', invoiceNumber + ' added for ' + clientName + '.', 'success');
    }

    CF.closeModal('paymentModal');
    render();
  }

  function confirmDeletePayment(id) {
    var data = CF.readData();
    var pay = data.payments.find(function (p) { return p.id === id; });
    if (!pay) return;

    CF.confirmAction({
      title: 'Delete Invoice',
      message: 'Are you sure you want to permanently delete invoice ' + pay.invoiceNumber + ' (' + CF.formatCurrency(pay.amount) + ')?',
      confirmText: 'Delete Invoice',
      onConfirm: function () {
        var fresh = CF.readData();
        fresh.payments = fresh.payments.filter(function (p) { return p.id !== id; });
        CF.writeData(fresh);
        CF.logActivity('payment', 'Deleted invoice ' + pay.invoiceNumber);
        CF.showToast('Invoice Deleted', pay.invoiceNumber + ' removed.', 'info');
        render();
      }
    });
  }

  function openInvoiceModal(id) {
    var data = CF.readData();
    var pay = data.payments.find(function (p) { return p.id === id; });
    if (!pay) return;

    var client = data.clients.find(function (c) { return c.id === pay.clientId; }) || {
      name: 'Client',
      company: '',
      email: '',
      phone: ''
    };
    var proj = data.projects.find(function (pr) { return pr.id === pay.projectId; });
    var settings = data.settings;

    var subtotal = Number(pay.amount) || 0;
    var taxRate = Number(settings.taxRate) || 0;
    var taxAmount = taxRate > 0 ? (subtotal * taxRate) / 100 : 0;
    var grandTotal = subtotal + taxAmount;
    var stampClass = pay.status === 'Paid' ? 'invoice-stamp-paid' : 'invoice-stamp-due';

    var body = document.getElementById('invoicePreviewBody');
    body.innerHTML =
      '<div class="invoice-sheet">' +
        '<div class="invoice-header">' +
          '<div>' +
            '<div class="invoice-brand">' + CF.escapeHtml(settings.companyName || 'ClientFlow Studio') + '</div>' +
            '<div style="font-size:0.84rem;color:#475569;margin-top:6px;white-space:pre-line;line-height:1.5;">' +
              CF.escapeHtml(settings.address || '') +
            '</div>' +
            '<div style="font-size:0.84rem;color:#475569;margin-top:4px;">' +
              CF.escapeHtml(settings.email || '') + (settings.phone ? ' · ' + CF.escapeHtml(settings.phone) : '') +
            '</div>' +
          '</div>' +
          '<div class="invoice-meta">' +
            '<div class="invoice-title">INVOICE</div>' +
            '<div>Invoice #: <strong>' + CF.escapeHtml(pay.invoiceNumber) + '</strong></div>' +
            '<div>Issue Date: <strong>' + CF.escapeHtml(CF.formatDate(pay.date)) + '</strong></div>' +
            '<div><span class="invoice-stamp ' + stampClass + '">' + CF.escapeHtml(pay.status) + '</span></div>' +
          '</div>' +
        '</div>' +

        '<div class="invoice-parties">' +
          '<div>' +
            '<div class="invoice-party-label">Bill To</div>' +
            '<div style="font-weight:700;font-size:1rem;color:#0f172a;">' + CF.escapeHtml(client.name) + '</div>' +
            (client.company ? '<div style="font-size:0.88rem;color:#334155;">' + CF.escapeHtml(client.company) + '</div>' : '') +
            (client.email ? '<div style="font-size:0.84rem;color:#64748b;margin-top:2px;">' + CF.escapeHtml(client.email) + '</div>' : '') +
            (client.phone ? '<div style="font-size:0.84rem;color:#64748b;">' + CF.escapeHtml(client.phone) + '</div>' : '') +
          '</div>' +
          '<div>' +
            '<div class="invoice-party-label">Project Reference</div>' +
            '<div style="font-weight:600;color:#0f172a;">' + CF.escapeHtml(proj ? proj.title : 'General Services') + '</div>' +
            (proj && proj.deadline ? '<div style="font-size:0.84rem;color:#64748b;margin-top:2px;">Target Deadline: ' + CF.escapeHtml(CF.formatDate(proj.deadline)) + '</div>' : '') +
          '</div>' +
        '</div>' +

        '<table class="invoice-table">' +
          '<thead><tr>' +
            '<th>Description</th>' +
            '<th style="text-align:right;width:90px;">Qty</th>' +
            '<th style="text-align:right;width:140px;">Amount</th>' +
          '</tr></thead>' +
          '<tbody>' +
            '<tr>' +
              '<td>' +
                '<strong>' + CF.escapeHtml(pay.description || 'Professional services') + '</strong>' +
                (proj ? '<div style="font-size:0.8rem;color:#64748b;margin-top:2px;">Project: ' + CF.escapeHtml(proj.title) + '</div>' : '') +
              '</td>' +
              '<td style="text-align:right;font-variant-numeric:tabular-nums;">1</td>' +
              '<td style="text-align:right;font-weight:600;font-variant-numeric:tabular-nums;">' + CF.formatCurrency(subtotal) + '</td>' +
            '</tr>' +
          '</tbody>' +
        '</table>' +

        '<div class="invoice-totals">' +
          '<div class="invoice-total-row"><span>Subtotal</span><span>' + CF.formatCurrency(subtotal) + '</span></div>' +
          (taxRate > 0 ? '<div class="invoice-total-row"><span>Tax (' + taxRate + '%)</span><span>' + CF.formatCurrency(taxAmount) + '</span></div>' : '') +
          '<div class="invoice-total-row invoice-total-grand"><span>Total</span><span>' + CF.formatCurrency(grandTotal) + '</span></div>' +
        '</div>' +

        '<div style="margin-top:36px;padding-top:16px;border-top:1px solid #e2e8f0;font-size:0.8rem;color:#64748b;text-align:center;">' +
          'Thank you for your business! ' +
          (pay.status === 'Due' ? 'Payment is appreciated upon receipt.' : 'This invoice has been paid in full.') +
        '</div>' +
      '</div>';

    document.getElementById('invoiceModalTitle').textContent = 'Invoice ' + pay.invoiceNumber;
    var modal = document.getElementById('invoiceModal');
    modal.classList.add('print-active');
    CF.openModal('invoiceModal');
  }
})();
