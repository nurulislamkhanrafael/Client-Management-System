/* ==========================================================================
   ClientFlow — Client Details Page Script
   Contact Info, Linked Projects, Payments & Timestamped Notes
   ========================================================================== */

(function () {
  'use strict';

  var CF = window.ClientFlow;
  var clientId = null;
  var activeTab = 'projects';

  document.addEventListener('DOMContentLoaded', function () {
    var shell = CF.initAppShell('client-details');
    if (!shell) return;

    var params = new URLSearchParams(window.location.search);
    clientId = params.get('id');
    if (params.get('tab') && ['projects', 'payments', 'notes'].indexOf(params.get('tab')) !== -1) {
      activeTab = params.get('tab');
    }

    bindModalForms();
    render();
  });

  function bindModalForms() {
    document.getElementById('editClientForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var form = e.target;
      CF.clearFormErrors(form);

      var name = document.getElementById('detailClientName').value.trim();
      var company = document.getElementById('detailClientCompany').value.trim();
      var email = document.getElementById('detailClientEmail').value.trim();
      var phone = document.getElementById('detailClientPhone').value.trim();
      var status = document.getElementById('detailClientStatus').value;

      var bad = false;
      if (!name) { CF.setFieldError('detailClientName', 'Please enter the client\'s name.'); bad = true; }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { CF.setFieldError('detailClientEmail', 'Please enter a valid email.'); bad = true; }
      if (bad) return;

      var data = CF.readData();
      var client = data.clients.find(function (c) { return c.id === clientId; });
      if (!client) return;
      client.name = name;
      client.company = company;
      client.email = email;
      client.phone = phone;
      client.status = status;
      CF.writeData(data);
      CF.logActivity('client', 'Updated client profile for ' + name);
      CF.showToast('Client Updated', name + ' saved successfully.', 'success');
      CF.closeModal('editClientModal');
      render();
    });

    document.getElementById('quickProjectForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var form = e.target;
      CF.clearFormErrors(form);

      var title = document.getElementById('qpTitle').value.trim();
      var deadline = document.getElementById('qpDeadline').value;
      var budget = parseFloat(document.getElementById('qpBudget').value);
      var status = document.getElementById('qpStatus').value;

      var bad = false;
      if (!title) { CF.setFieldError('qpTitle', 'Please enter a project title.'); bad = true; }
      if (!deadline) { CF.setFieldError('qpDeadline', 'Please choose a deadline.'); bad = true; }
      if (isNaN(budget) || budget < 0) { CF.setFieldError('qpBudget', 'Enter a valid budget amount.'); bad = true; }
      if (bad) return;

      var data = CF.readData();
      var client = data.clients.find(function (c) { return c.id === clientId; });
      if (!client) return;

      data.projects.unshift({
        id: CF.uid('prj'),
        clientId: clientId,
        title: title,
        deadline: deadline,
        budget: budget,
        status: status,
        createdAt: new Date().toISOString()
      });
      CF.writeData(data);
      CF.logActivity('project', 'Created project "' + title + '" for ' + client.name);
      CF.showToast('Project Added', title + ' created.', 'success');
      CF.closeModal('quickProjectModal');
      activeTab = 'projects';
      render();
    });

    document.getElementById('quickPaymentForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var form = e.target;
      CF.clearFormErrors(form);

      var invoiceNumber = document.getElementById('qpayInvoice').value.trim();
      var amount = parseFloat(document.getElementById('qpayAmount').value);
      var date = document.getElementById('qpayDate').value;
      var status = document.getElementById('qpayStatus').value;
      var projectId = document.getElementById('qpayProject').value;
      var description = document.getElementById('qpayDesc').value.trim();

      var bad = false;
      if (!invoiceNumber) { CF.setFieldError('qpayInvoice', 'Invoice number is required.'); bad = true; }
      if (isNaN(amount) || amount <= 0) { CF.setFieldError('qpayAmount', 'Enter an amount greater than 0.'); bad = true; }
      if (!date) { CF.setFieldError('qpayDate', 'Please select a date.'); bad = true; }
      if (bad) return;

      var data = CF.readData();
      var client = data.clients.find(function (c) { return c.id === clientId; });
      if (!client) return;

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
      CF.logActivity('payment', 'Created invoice ' + invoiceNumber + ' (' + CF.formatCurrency(amount) + ') for ' + client.name);
      CF.showToast('Invoice Created', invoiceNumber + ' added.', 'success');
      CF.closeModal('quickPaymentModal');
      activeTab = 'payments';
      render();
    });
  }

  function render() {
    var root = document.getElementById('clientDetailsRoot');
    var data = CF.readData();
    var client = clientId ? data.clients.find(function (c) { return c.id === clientId; }) : null;

    if (!client) {
      root.innerHTML =
        '<div class="card"><div class="empty-state">' +
          '<div class="empty-icon">' + CF.ICONS.user + '</div>' +
          '<div class="empty-title">Client not found</div>' +
          '<div class="empty-desc">This client record may have been deleted or the link is invalid.</div>' +
          '<a href="clients.html" class="btn btn-primary">Return to Clients</a>' +
        '</div></div>';
      return;
    }

    document.title = client.name + ' — ClientFlow';

    var projects = data.projects.filter(function (p) { return p.clientId === client.id; });
    var payments = data.payments.filter(function (p) { return p.clientId === client.id; })
      .sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')); });
    var notes = data.notes.filter(function (n) { return n.clientId === client.id; })
      .sort(function (a, b) { return String(b.createdAt || '').localeCompare(String(a.createdAt || '')); });

    var totalPaid = payments.filter(function (p) { return p.status === 'Paid'; })
      .reduce(function (s, p) { return s + (Number(p.amount) || 0); }, 0);
    var totalDue = payments.filter(function (p) { return p.status === 'Due'; })
      .reduce(function (s, p) { return s + (Number(p.amount) || 0); }, 0);
    var activeProjCount = projects.filter(function (p) { return p.status !== 'Completed' && p.status !== 'On Hold'; }).length;

    root.innerHTML =
      /* Hero Card */
      '<section class="card detail-hero">' +
        '<div class="detail-identity">' +
          '<span class="avatar avatar-lg ' + CF.getAvatarColor(client.id) + '">' + CF.escapeHtml(CF.getInitials(client.name)) + '</span>' +
          '<div style="min-width:0;">' +
            '<div class="detail-name-row">' +
              '<h1 class="detail-name">' + CF.escapeHtml(client.name) + '</h1>' +
              '<span class="badge ' + CF.statusBadgeClass(client.status) + '">' + CF.escapeHtml(client.status) + '</span>' +
            '</div>' +
            '<div class="detail-company">' + CF.escapeHtml(client.company || 'Independent Client') + ' · Added ' + CF.escapeHtml(CF.formatDate(client.createdAt)) + '</div>' +
            '<div class="detail-contacts">' +
              '<a href="mailto:' + encodeURIComponent(client.email) + '" class="detail-contact-item">' + CF.ICONS.mail + '<span>' + CF.escapeHtml(client.email) + '</span></a>' +
              (client.phone ? '<a href="tel:' + CF.escapeHtml(client.phone.replace(/[^\d+]/g, '')) + '" class="detail-contact-item">' + CF.ICONS.phone + '<span>' + CF.escapeHtml(client.phone) + '</span></a>' : '') +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="page-actions">' +
          '<button type="button" class="btn btn-secondary btn-sm" id="editClientBtn">' + CF.ICONS.edit + '<span>Edit</span></button>' +
          '<button type="button" class="btn btn-danger-soft btn-sm" id="deleteClientBtn">' + CF.ICONS.trash + '<span>Delete</span></button>' +
        '</div>' +
      '</section>' +

      /* Summary Mini Stats */
      '<section class="mini-stats-grid">' +
        '<div class="card mini-stat-card">' +
          '<div class="mini-stat-label">Total Paid</div>' +
          '<div class="mini-stat-value" style="color:var(--color-success-text);">' + CF.formatCurrency(totalPaid) + '</div>' +
        '</div>' +
        '<div class="card mini-stat-card">' +
          '<div class="mini-stat-label">Outstanding Due</div>' +
          '<div class="mini-stat-value" style="color:' + (totalDue > 0 ? 'var(--color-warning-text)' : 'var(--color-text)') + ';">' + CF.formatCurrency(totalDue) + '</div>' +
        '</div>' +
        '<div class="card mini-stat-card">' +
          '<div class="mini-stat-label">Active Projects</div>' +
          '<div class="mini-stat-value">' + activeProjCount + ' <span style="font-size:0.85rem;font-weight:500;color:var(--color-text-muted);">/ ' + projects.length + '</span></div>' +
        '</div>' +
        '<div class="card mini-stat-card">' +
          '<div class="mini-stat-label">Saved Notes</div>' +
          '<div class="mini-stat-value">' + notes.length + '</div>' +
        '</div>' +
      '</section>' +

      /* Tabbed Card */
      '<section class="card">' +
        '<div class="tabs" role="tablist">' +
          '<button type="button" class="tab-btn' + (activeTab === 'projects' ? ' active' : '') + '" data-tab="projects" role="tab">Projects <span class="chip-count">' + projects.length + '</span></button>' +
          '<button type="button" class="tab-btn' + (activeTab === 'payments' ? ' active' : '') + '" data-tab="payments" role="tab">Payments <span class="chip-count">' + payments.length + '</span></button>' +
          '<button type="button" class="tab-btn' + (activeTab === 'notes' ? ' active' : '') + '" data-tab="notes" role="tab">Notes <span class="chip-count">' + notes.length + '</span></button>' +
        '</div>' +

        /* Projects Tab */
        '<div class="tab-panel' + (activeTab === 'projects' ? ' active' : '') + '" id="panel-projects">' +
          renderProjectsPanel(projects) +
        '</div>' +

        /* Payments Tab */
        '<div class="tab-panel' + (activeTab === 'payments' ? ' active' : '') + '" id="panel-payments">' +
          renderPaymentsPanel(payments, projects) +
        '</div>' +

        /* Notes Tab */
        '<div class="tab-panel' + (activeTab === 'notes' ? ' active' : '') + '" id="panel-notes">' +
          renderNotesPanel(notes) +
        '</div>' +
      '</section>';

    // Bind dynamic handlers
    document.getElementById('editClientBtn').addEventListener('click', function () {
      var form = document.getElementById('editClientForm');
      CF.clearFormErrors(form);
      document.getElementById('detailClientName').value = client.name || '';
      document.getElementById('detailClientCompany').value = client.company || '';
      document.getElementById('detailClientEmail').value = client.email || '';
      document.getElementById('detailClientPhone').value = client.phone || '';
      document.getElementById('detailClientStatus').value = client.status || 'Active';
      CF.openModal('editClientModal');
    });

    document.getElementById('deleteClientBtn').addEventListener('click', function () {
      CF.confirmAction({
        title: 'Delete Client',
        message: 'Permanently delete ' + client.name + ' and all linked projects, payments, and notes?',
        confirmText: 'Delete Client',
        onConfirm: function () {
          var fresh = CF.readData();
          fresh.clients = fresh.clients.filter(function (c) { return c.id !== client.id; });
          fresh.projects = fresh.projects.filter(function (p) { return p.clientId !== client.id; });
          fresh.payments = fresh.payments.filter(function (p) { return p.clientId !== client.id; });
          fresh.notes = fresh.notes.filter(function (n) { return n.clientId !== client.id; });
          CF.writeData(fresh);
          CF.logActivity('client', 'Deleted client ' + client.name);
          window.location.href = 'clients.html';
        }
      });
    });

    root.querySelectorAll('[data-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeTab = btn.getAttribute('data-tab');
        root.querySelectorAll('[data-tab]').forEach(function (b) { b.classList.remove('active'); });
        root.querySelectorAll('.tab-panel').forEach(function (p) { p.classList.remove('active'); });
        btn.classList.add('active');
        document.getElementById('panel-' + activeTab).classList.add('active');
      });
    });

    var addProjBtn = document.getElementById('detailAddProjectBtn');
    if (addProjBtn) {
      addProjBtn.addEventListener('click', function () {
        var form = document.getElementById('quickProjectForm');
        form.reset();
        CF.clearFormErrors(form);
        var d = new Date();
        d.setDate(d.getDate() + 14);
        document.getElementById('qpDeadline').value = CF.toISODate(d);
        CF.openModal('quickProjectModal');
      });
    }

    var addPayBtn = document.getElementById('detailAddPaymentBtn');
    if (addPayBtn) {
      addPayBtn.addEventListener('click', function () {
        var form = document.getElementById('quickPaymentForm');
        form.reset();
        CF.clearFormErrors(form);
        document.getElementById('qpayInvoice').value = CF.nextInvoiceNumber();
        document.getElementById('qpayDate').value = CF.toISODate(new Date());
        var projSel = document.getElementById('qpayProject');
        projSel.innerHTML = '<option value="">No specific project</option>' +
          projects.map(function (p) {
            return '<option value="' + CF.escapeHtml(p.id) + '">' + CF.escapeHtml(p.title) + '</option>';
          }).join('');
        CF.openModal('quickPaymentModal');
      });
    }

    root.querySelectorAll('[data-toggle-paid]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var pid = btn.getAttribute('data-toggle-paid');
        var fresh = CF.readData();
        var pay = fresh.payments.find(function (item) { return item.id === pid; });
        if (!pay) return;
        pay.status = pay.status === 'Paid' ? 'Due' : 'Paid';
        CF.writeData(fresh);
        CF.logActivity('payment', 'Marked invoice ' + pay.invoiceNumber + ' as ' + pay.status);
        CF.showToast('Payment Updated', pay.invoiceNumber + ' is now ' + pay.status + '.', 'success');
        render();
      });
    });

    var noteForm = document.getElementById('addNoteForm');
    if (noteForm) {
      var noteTextarea = document.getElementById('newNoteText');
      if (noteTextarea) {
        noteTextarea.addEventListener('input', function () {
          noteTextarea.classList.remove('is-invalid');
          var grp = noteTextarea.closest('.form-group');
          if (grp) grp.classList.remove('has-error');
        });
      }
      noteForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var textarea = document.getElementById('newNoteText');
        var text = textarea.value.trim();
        if (!text) {
          CF.setFieldError('newNoteText', 'Please write a note before saving.');
          return;
        }
        var fresh = CF.readData();
        fresh.notes.unshift({
          id: CF.uid('nte'),
          clientId: client.id,
          text: text,
          createdAt: new Date().toISOString()
        });
        CF.writeData(fresh);
        CF.logActivity('note', 'Added a note on ' + client.name);
        CF.showToast('Note Saved', 'Your client note has been added.', 'success');
        render();
      });
    }

    root.querySelectorAll('[data-delete-note]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var nid = btn.getAttribute('data-delete-note');
        CF.confirmAction({
          title: 'Delete Note',
          message: 'Remove this note from ' + client.name + '\'s profile?',
          confirmText: 'Delete Note',
          onConfirm: function () {
            var fresh = CF.readData();
            fresh.notes = fresh.notes.filter(function (n) { return n.id !== nid; });
            CF.writeData(fresh);
            CF.showToast('Note Deleted', 'The note was removed.', 'info');
            render();
          }
        });
      });
    });

    CF.refreshSidebarBadges();
  }

  function renderProjectsPanel(projects) {
    var header =
      '<div class="toolbar">' +
        '<span style="font-size:0.9rem;color:var(--color-text-muted);">' + projects.length + ' project' + (projects.length === 1 ? '' : 's') + ' linked to this client</span>' +
        '<button type="button" class="btn btn-primary btn-sm" id="detailAddProjectBtn">' + CF.ICONS.plus + '<span>Add Project</span></button>' +
      '</div>';

    if (projects.length === 0) {
      return header +
        '<div class="empty-state empty-state-compact">' +
          '<div class="empty-icon">' + CF.ICONS.projects + '</div>' +
          '<div class="empty-title">No projects yet</div>' +
          '<div class="empty-desc">Create the first project for this client to track deadlines and budgets.</div>' +
        '</div>';
    }

    var rows = projects.map(function (p) {
      var overdue = p.status !== 'Completed' && p.status !== 'On Hold' && CF.isOverdue(p.deadline);
      return (
        '<tr>' +
          '<td class="card-head-cell" data-label="Project"><span class="table-primary-text">' + CF.escapeHtml(p.title) + '</span></td>' +
          '<td data-label="Deadline">' + CF.escapeHtml(CF.formatDate(p.deadline)) + (overdue ? ' <span class="badge badge-danger" style="margin-left:6px;">Overdue</span>' : '') + '</td>' +
          '<td data-label="Budget" class="tabular-nums"><strong>' + CF.formatCurrency(p.budget) + '</strong></td>' +
          '<td data-label="Status"><span class="badge ' + CF.statusBadgeClass(p.status) + '">' + CF.escapeHtml(p.status) + '</span></td>' +
          '<td data-label="" class="no-label text-right"><a href="projects.html?search=' + encodeURIComponent(p.title) + '" class="btn btn-ghost btn-sm">Manage</a></td>' +
        '</tr>'
      );
    }).join('');

    return header +
      '<div class="table-wrapper"><table class="data-table">' +
        '<thead><tr><th>Project</th><th>Deadline</th><th>Budget</th><th>Status</th><th class="text-right">Action</th></tr></thead>' +
        '<tbody>' + rows + '</tbody>' +
      '</table></div>';
  }

  function renderPaymentsPanel(payments, projects) {
    var header =
      '<div class="toolbar">' +
        '<span style="font-size:0.9rem;color:var(--color-text-muted);">' + payments.length + ' invoice' + (payments.length === 1 ? '' : 's') + ' recorded</span>' +
        '<button type="button" class="btn btn-primary btn-sm" id="detailAddPaymentBtn">' + CF.ICONS.plus + '<span>New Invoice</span></button>' +
      '</div>';

    if (payments.length === 0) {
      return header +
        '<div class="empty-state empty-state-compact">' +
          '<div class="empty-icon">' + CF.ICONS.payments + '</div>' +
          '<div class="empty-title">No payments yet</div>' +
          '<div class="empty-desc">Create an invoice to track deposits, milestones, and printable receipts.</div>' +
        '</div>';
    }

    var rows = payments.map(function (p) {
      var proj = projects.find(function (item) { return item.id === p.projectId; });
      return (
        '<tr>' +
          '<td class="card-head-cell" data-label="Invoice">' +
            '<span class="table-primary-text">' + CF.escapeHtml(p.invoiceNumber) + '</span>' +
            '<span class="table-secondary-text">' + CF.escapeHtml(p.description || (proj ? proj.title : 'Service invoice')) + '</span>' +
          '</td>' +
          '<td data-label="Date">' + CF.escapeHtml(CF.formatDate(p.date)) + '</td>' +
          '<td data-label="Amount" class="tabular-nums"><strong>' + CF.formatCurrency(p.amount) + '</strong></td>' +
          '<td data-label="Status"><span class="badge ' + CF.statusBadgeClass(p.status) + '">' + CF.escapeHtml(p.status) + '</span></td>' +
          '<td data-label="" class="no-label text-right">' +
            '<div class="table-actions">' +
              '<button type="button" class="btn btn-secondary btn-sm" data-toggle-paid="' + CF.escapeHtml(p.id) + '" style="height:30px;font-size:0.76rem;">' + (p.status === 'Paid' ? 'Mark Due' : 'Mark Paid') + '</button>' +
              '<a href="payments.html?invoice=' + encodeURIComponent(p.id) + '" class="btn-icon btn-icon-sm" title="Print invoice">' + CF.ICONS.printer + '</a>' +
            '</div>' +
          '</td>' +
        '</tr>'
      );
    }).join('');

    return header +
      '<div class="table-wrapper"><table class="data-table">' +
        '<thead><tr><th>Invoice</th><th>Date</th><th>Amount</th><th>Status</th><th class="text-right">Actions</th></tr></thead>' +
        '<tbody>' + rows + '</tbody>' +
      '</table></div>';
  }

  function renderNotesPanel(notes) {
    var formHtml =
      '<form id="addNoteForm" style="margin-bottom:20px;" novalidate>' +
        '<div class="form-group">' +
          '<label for="newNoteText" class="form-label">Add a client note</label>' +
          '<textarea id="newNoteText" class="form-control" placeholder="Meeting summaries, next steps, billing preferences..."></textarea>' +
          '<span class="form-error">Please write a note before saving.</span>' +
        '</div>' +
        '<div style="display:flex;justify-content:flex-end;">' +
          '<button type="submit" class="btn btn-primary btn-sm">' + CF.ICONS.plus + '<span>Save Note</span></button>' +
        '</div>' +
      '</form>';

    if (notes.length === 0) {
      return '<div class="card-body">' + formHtml +
        '<div class="empty-state empty-state-compact">' +
          '<div class="empty-icon">' + CF.ICONS.note + '</div>' +
          '<div class="empty-title">No notes yet</div>' +
          '<div class="empty-desc">Keep call recaps and important details right next to this client.</div>' +
        '</div></div>';
    }

    var notesList = notes.map(function (n) {
      return (
        '<div class="note-card">' +
          '<div class="note-text">' + CF.escapeHtml(n.text) + '</div>' +
          '<div class="note-meta">' +
            '<span>' + CF.escapeHtml(CF.formatDate(n.createdAt)) + ' · ' + CF.escapeHtml(CF.formatRelativeTime(n.createdAt)) + '</span>' +
            '<button type="button" class="btn-icon btn-icon-sm btn-icon-danger" data-delete-note="' + CF.escapeHtml(n.id) + '" title="Delete note" aria-label="Delete note">' + CF.ICONS.trash + '</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    return '<div class="card-body">' + formHtml + notesList + '</div>';
  }
})();
