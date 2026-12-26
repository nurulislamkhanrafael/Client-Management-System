/* ==========================================================================
   ClientFlow — Projects Page Script
   Add, Edit, Delete, Search, Status & Client Filters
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
    var shell = CF.initAppShell('projects');
    if (!shell) return;

    var params = new URLSearchParams(window.location.search);
    if (params.get('search')) {
      state.search = params.get('search');
      document.getElementById('projectSearchInput').value = state.search;
    }

    bindEvents();
    render();

    if (params.get('new') === '1') {
      openAddModal();
    }
  });

  function bindEvents() {
    document.getElementById('addProjectBtn').addEventListener('click', openAddModal);

    var searchInput = document.getElementById('projectSearchInput');
    searchInput.addEventListener('input', function () {
      state.search = searchInput.value;
      renderTable();
    });

    document.getElementById('projectStatusFilter').addEventListener('change', function (e) {
      state.status = e.target.value;
      renderTable();
    });

    document.getElementById('projectClientFilter').addEventListener('change', function (e) {
      state.clientId = e.target.value;
      renderTable();
    });

    var form = document.getElementById('projectForm');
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
    renderStats(data.projects);
    populateClientFilter(data.clients);
    renderTable(data);
    CF.refreshSidebarBadges();
  }

  function renderStats(projects) {
    var total = projects.length;
    var inProgress = projects.filter(function (p) { return p.status === 'In Progress' || p.status === 'Review'; }).length;
    var completed = projects.filter(function (p) { return p.status === 'Completed'; }).length;
    var overdue = projects.filter(function (p) {
      return p.status !== 'Completed' && p.status !== 'On Hold' && CF.isOverdue(p.deadline);
    }).length;
    var totalBudget = projects.reduce(function (s, p) { return s + (Number(p.budget) || 0); }, 0);

    document.getElementById('projectStatsGrid').innerHTML =
      '<div class="card mini-stat-card">' +
        '<div class="mini-stat-label">Total Projects</div>' +
        '<div class="mini-stat-value">' + total + '</div>' +
      '</div>' +
      '<div class="card mini-stat-card">' +
        '<div class="mini-stat-label">In Progress / Review</div>' +
        '<div class="mini-stat-value" style="color:var(--color-primary);">' + inProgress + '</div>' +
      '</div>' +
      '<div class="card mini-stat-card">' +
        '<div class="mini-stat-label">Completed</div>' +
        '<div class="mini-stat-value" style="color:var(--color-success-text);">' + completed + '</div>' +
      '</div>' +
      '<div class="card mini-stat-card">' +
        '<div class="mini-stat-label">' + (overdue > 0 ? 'Overdue Projects' : 'Total Budget') + '</div>' +
        '<div class="mini-stat-value" style="color:' + (overdue > 0 ? 'var(--color-danger-text)' : 'var(--color-text)') + ';">' +
          (overdue > 0 ? overdue : CF.formatCurrency(totalBudget)) +
        '</div>' +
      '</div>';
  }

  function populateClientFilter(clients) {
    var sel = document.getElementById('projectClientFilter');
    sel.innerHTML = '<option value="All">All Clients</option>' +
      clients.map(function (c) {
        return '<option value="' + CF.escapeHtml(c.id) + '"' + (state.clientId === c.id ? ' selected' : '') + '>' + CF.escapeHtml(c.name) + '</option>';
      }).join('');
  }

  function populateClientSelect(selectedId) {
    var clients = CF.readData().clients;
    var sel = document.getElementById('projectClient');
    if (clients.length === 0) {
      sel.innerHTML = '<option value="">No clients available — add a client first</option>';
      return;
    }
    sel.innerHTML = '<option value="">Select a client...</option>' +
      clients.map(function (c) {
        return '<option value="' + CF.escapeHtml(c.id) + '"' + (selectedId === c.id ? ' selected' : '') + '>' +
          CF.escapeHtml(c.name) + (c.company ? ' (' + CF.escapeHtml(c.company) + ')' : '') +
        '</option>';
      }).join('');
  }

  function renderTable(dataOpt) {
    var data = dataOpt || CF.readData();
    var container = document.getElementById('projectsTableWrap');
    var q = state.search.trim().toLowerCase();

    var filtered = data.projects.filter(function (p) {
      if (state.status !== 'All' && p.status !== state.status) return false;
      if (state.clientId !== 'All' && p.clientId !== state.clientId) return false;
      if (!q) return true;
      var clientName = CF.getClientName(p.clientId, data);
      return (p.title + ' ' + clientName + ' ' + p.status).toLowerCase().indexOf(q) !== -1;
    }).sort(function (a, b) {
      return String(a.deadline || '').localeCompare(String(b.deadline || ''));
    });

    if (data.projects.length === 0) {
      container.innerHTML =
        '<div class="empty-state">' +
          '<div class="empty-icon">' + CF.ICONS.projects + '</div>' +
          '<div class="empty-title">No projects yet</div>' +
          '<div class="empty-desc">Create your first project to organize deadlines, budgets, and client deliverables.</div>' +
          '<button type="button" class="btn btn-primary" id="emptyAddProjectBtn">' + CF.ICONS.plus + '<span>Add Project</span></button>' +
        '</div>';
      document.getElementById('emptyAddProjectBtn').addEventListener('click', openAddModal);
      return;
    }

    if (filtered.length === 0) {
      container.innerHTML =
        '<div class="empty-state">' +
          '<div class="empty-icon">' + CF.ICONS.search + '</div>' +
          '<div class="empty-title">No matching projects</div>' +
          '<div class="empty-desc">Try changing your search text, status, or client filter.</div>' +
          '<button type="button" class="btn btn-secondary" id="clearProjFiltersBtn">Clear filters</button>' +
        '</div>';
      document.getElementById('clearProjFiltersBtn').addEventListener('click', function () {
        state.search = '';
        state.status = 'All';
        state.clientId = 'All';
        document.getElementById('projectSearchInput').value = '';
        document.getElementById('projectStatusFilter').value = 'All';
        document.getElementById('projectClientFilter').value = 'All';
        renderTable();
      });
      return;
    }

    var rows = filtered.map(function (p) {
      var client = data.clients.find(function (c) { return c.id === p.clientId; });
      var overdue = p.status !== 'Completed' && p.status !== 'On Hold' && CF.isOverdue(p.deadline);

      return (
        '<tr>' +
          '<td class="card-head-cell" data-label="Project">' +
            '<span class="table-primary-text">' + CF.escapeHtml(p.title) + '</span>' +
            '<span class="table-secondary-text">Added ' + CF.escapeHtml(CF.formatDate(p.createdAt)) + '</span>' +
          '</td>' +
          '<td data-label="Client">' +
            (client
              ? '<a href="client-details.html?id=' + encodeURIComponent(client.id) + '" class="table-primary-text" style="font-weight:500;color:var(--color-primary);">' + CF.escapeHtml(client.name) + '</a>'
              : '<span class="table-secondary-text">Unassigned</span>') +
          '</td>' +
          '<td data-label="Deadline">' +
            '<div>' +
              '<span style="' + (overdue ? 'color:var(--color-danger-text);font-weight:600;' : '') + '">' + CF.escapeHtml(CF.formatDate(p.deadline)) + '</span>' +
              (overdue ? '<span class="table-secondary-text" style="color:var(--color-danger-text);font-weight:600;">Overdue</span>' : '') +
            '</div>' +
          '</td>' +
          '<td data-label="Budget" class="tabular-nums">' +
            '<strong style="color:var(--color-text);">' + CF.formatCurrency(p.budget) + '</strong>' +
          '</td>' +
          '<td data-label="Status">' +
            '<span class="badge ' + CF.statusBadgeClass(p.status) + '">' + CF.escapeHtml(p.status) + '</span>' +
          '</td>' +
          '<td data-label="" class="no-label text-right">' +
            '<div class="table-actions">' +
              '<button type="button" class="btn-icon btn-icon-sm" data-edit-project="' + CF.escapeHtml(p.id) + '" title="Edit project" aria-label="Edit ' + CF.escapeHtml(p.title) + '">' + CF.ICONS.edit + '</button>' +
              '<button type="button" class="btn-icon btn-icon-sm btn-icon-danger" data-delete-project="' + CF.escapeHtml(p.id) + '" title="Delete project" aria-label="Delete ' + CF.escapeHtml(p.title) + '">' + CF.ICONS.trash + '</button>' +
            '</div>' +
          '</td>' +
        '</tr>'
      );
    }).join('');

    container.innerHTML =
      '<div class="table-wrapper">' +
        '<table class="data-table">' +
          '<thead><tr>' +
            '<th>Project</th>' +
            '<th>Client</th>' +
            '<th>Deadline</th>' +
            '<th>Budget</th>' +
            '<th>Status</th>' +
            '<th class="text-right">Actions</th>' +
          '</tr></thead>' +
          '<tbody>' + rows + '</tbody>' +
        '</table>' +
      '</div>';

    container.querySelectorAll('[data-edit-project]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openEditModal(btn.getAttribute('data-edit-project'));
      });
    });

    container.querySelectorAll('[data-delete-project]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        confirmDeleteProject(btn.getAttribute('data-delete-project'));
      });
    });
  }

  function openAddModal() {
    var form = document.getElementById('projectForm');
    form.reset();
    CF.clearFormErrors(form);
    document.getElementById('projectId').value = '';
    populateClientSelect('');
    var defaultDeadline = new Date();
    defaultDeadline.setDate(defaultDeadline.getDate() + 14);
    document.getElementById('projectDeadline').value = CF.toISODate(defaultDeadline);
    document.getElementById('projectStatus').value = 'In Progress';
    document.getElementById('projectModalTitle').textContent = 'Add Project';
    document.getElementById('saveProjectBtn').textContent = 'Add Project';
    CF.openModal('projectModal');
  }

  function openEditModal(id) {
    var data = CF.readData();
    var p = data.projects.find(function (item) { return item.id === id; });
    if (!p) return;

    var form = document.getElementById('projectForm');
    CF.clearFormErrors(form);
    document.getElementById('projectId').value = p.id;
    document.getElementById('projectTitle').value = p.title || '';
    populateClientSelect(p.clientId);
    document.getElementById('projectDeadline').value = p.deadline || '';
    document.getElementById('projectBudget').value = p.budget != null ? p.budget : '';
    document.getElementById('projectStatus').value = p.status || 'In Progress';
    document.getElementById('projectModalTitle').textContent = 'Edit Project';
    document.getElementById('saveProjectBtn').textContent = 'Save Changes';
    CF.openModal('projectModal');
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    var form = e.target;
    CF.clearFormErrors(form);

    var id = document.getElementById('projectId').value.trim();
    var title = document.getElementById('projectTitle').value.trim();
    var clientId = document.getElementById('projectClient').value;
    var deadline = document.getElementById('projectDeadline').value;
    var budget = parseFloat(document.getElementById('projectBudget').value);
    var status = document.getElementById('projectStatus').value;

    var bad = false;
    if (!title) { CF.setFieldError('projectTitle', 'Please enter a project title.'); bad = true; }
    if (!clientId) { CF.setFieldError('projectClient', 'Please select a client.'); bad = true; }
    if (!deadline) { CF.setFieldError('projectDeadline', 'Please choose a deadline date.'); bad = true; }
    if (isNaN(budget) || budget < 0) { CF.setFieldError('projectBudget', 'Enter a valid non-negative budget.'); bad = true; }
    if (!status) { CF.setFieldError('projectStatus', 'Please select a status.'); bad = true; }
    if (bad) return;

    var data = CF.readData();
    var clientName = CF.getClientName(clientId, data);

    if (id) {
      var existing = data.projects.find(function (p) { return p.id === id; });
      if (!existing) return;
      existing.title = title;
      existing.clientId = clientId;
      existing.deadline = deadline;
      existing.budget = budget;
      existing.status = status;
      CF.writeData(data);
      CF.logActivity('project', 'Updated project "' + title + '" (' + status + ')');
      CF.showToast('Project Updated', title + ' saved successfully.', 'success');
    } else {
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
      CF.logActivity('project', 'Created project "' + title + '" for ' + clientName);
      CF.showToast('Project Added', title + ' assigned to ' + clientName + '.', 'success');
    }

    CF.closeModal('projectModal');
    render();
  }

  function confirmDeleteProject(id) {
    var data = CF.readData();
    var proj = data.projects.find(function (p) { return p.id === id; });
    if (!proj) return;

    CF.confirmAction({
      title: 'Delete Project',
      message: 'Are you sure you want to delete "' + proj.title + '"? Any invoices linked to it will remain in Payments.',
      confirmText: 'Delete Project',
      onConfirm: function () {
        var fresh = CF.readData();
        fresh.projects = fresh.projects.filter(function (p) { return p.id !== id; });
        fresh.payments.forEach(function (pay) {
          if (pay.projectId === id) pay.projectId = '';
        });
        CF.writeData(fresh);
        CF.logActivity('project', 'Deleted project "' + proj.title + '"');
        CF.showToast('Project Deleted', proj.title + ' has been removed.', 'info');
        render();
      }
    });
  }
})();
