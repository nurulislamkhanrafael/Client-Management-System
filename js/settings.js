/* ==========================================================================
   ClientFlow — Settings Page Script
   Dark/Light Mode, Business Profile, JSON Export/Import & Demo Reset
   ========================================================================== */

(function () {
  'use strict';

  var CF = window.ClientFlow;

  document.addEventListener('DOMContentLoaded', function () {
    var shell = CF.initAppShell('settings');
    if (!shell) return;

    populateProfileForm(shell.data.settings);
    updateThemeCards();
    updateStorageSummary();

    document.getElementById('sessionInfoText').textContent = 'Signed in as ' + (shell.session.email || CF.DEMO_ACCOUNT.email);

    // Theme selector cards
    document.querySelectorAll('[data-select-theme]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var theme = btn.getAttribute('data-select-theme');
        CF.applyTheme(theme);
        updateThemeCards();
        CF.showToast('Theme Updated', 'Switched to ' + (theme === 'dark' ? 'Dark' : 'Light') + ' Mode.', 'info');
      });
    });

    window.addEventListener('clientflow:themechange', updateThemeCards);

    // Business profile form
    document.getElementById('settingsProfileForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var form = e.target;
      CF.clearFormErrors(form);

      var companyName = document.getElementById('setCompanyName').value.trim();
      var ownerName = document.getElementById('setOwnerName').value.trim();
      var email = document.getElementById('setEmail').value.trim();
      var phone = document.getElementById('setPhone').value.trim();
      var address = document.getElementById('setAddress').value.trim();
      var currency = document.getElementById('setCurrency').value;
      var taxRate = parseFloat(document.getElementById('setTaxRate').value);

      var bad = false;
      if (!companyName) { CF.setFieldError('setCompanyName', 'Company name is required.'); bad = true; }
      if (!ownerName) { CF.setFieldError('setOwnerName', 'Owner name is required.'); bad = true; }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        CF.setFieldError('setEmail', 'Please enter a valid email address.');
        bad = true;
      }
      if (bad) return;

      CF.updateSettings({
        companyName: companyName,
        ownerName: ownerName,
        email: email,
        phone: phone,
        address: address,
        currency: currency,
        taxRate: isNaN(taxRate) ? 0 : Math.max(0, Math.min(100, taxRate))
      });

      // Refresh shell brand & user display live
      CF.initAppShell('settings');
      updateStorageSummary();
      CF.showToast('Settings Saved', 'Business profile and invoice settings updated.', 'success');
    });

    // Export JSON
    document.getElementById('exportJsonBtn').addEventListener('click', function () {
      CF.exportDataJSON();
      updateStorageSummary();
      CF.showToast('Backup Exported', 'Your JSON backup file has been downloaded.', 'success');
    });

    // Import JSON
    document.getElementById('importJsonInput').addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!file) return;

      var reader = new FileReader();
      reader.onload = function () {
        var parsed;
        try {
          parsed = JSON.parse(String(reader.result || ''));
        } catch (err) {
          CF.showToast('Invalid JSON File', 'The selected file could not be parsed as valid JSON.', 'error');
          return;
        }

        var check = CF.validateImportedData(parsed);
        if (!check.valid) {
          CF.showToast('Import Failed', check.error, 'error');
          return;
        }

        CF.confirmAction({
          title: 'Import Backup Data?',
          message: 'Replace your current workspace with ' + parsed.clients.length + ' clients, ' + parsed.projects.length + ' projects, and ' + parsed.payments.length + ' payments from "' + file.name + '"?',
          confirmText: 'Import & Replace',
          variant: 'info',
          onConfirm: function () {
            var res = CF.importData(parsed);
            if (!res.valid) {
              CF.showToast('Import Failed', res.error, 'error');
              return;
            }
            populateProfileForm(res.data.settings);
            updateStorageSummary();
            CF.initAppShell('settings');
            CF.showToast('Import Successful', 'Workspace restored from ' + file.name + '.', 'success');
          }
        });
      };
      reader.onerror = function () {
        CF.showToast('Read Error', 'Could not read the selected file.', 'error');
      };
      reader.readAsText(file);
    });

    // Reset Demo Data
    document.getElementById('resetDataBtn').addEventListener('click', function () {
      CF.confirmAction({
        title: 'Reset to Sample Data?',
        message: 'This will overwrite all current clients, projects, payments, notes, and settings with the original demo dataset.',
        confirmText: 'Reset Workspace',
        onConfirm: function () {
          var fresh = CF.resetDemoData();
          populateProfileForm(fresh.settings);
          updateStorageSummary();
          CF.initAppShell('settings');
          CF.showToast('Workspace Reset', 'Original sample data has been restored.', 'info');
        }
      });
    });

    // Logout
    document.getElementById('settingsLogoutBtn').addEventListener('click', CF.logout);
  });

  function populateProfileForm(settings) {
    document.getElementById('setCompanyName').value = settings.companyName || '';
    document.getElementById('setOwnerName').value = settings.ownerName || '';
    document.getElementById('setEmail').value = settings.email || '';
    document.getElementById('setPhone').value = settings.phone || '';
    document.getElementById('setAddress').value = settings.address || '';
    document.getElementById('setCurrency').value = settings.currency || 'USD';
    document.getElementById('setTaxRate').value = settings.taxRate != null ? settings.taxRate : 0;
  }

  function updateThemeCards() {
    var theme = document.documentElement.getAttribute('data-theme') || CF.getUI().theme;
    var isDark = theme === 'dark';
    document.getElementById('themeLightBtn').classList.toggle('active', !isDark);
    document.getElementById('themeDarkBtn').classList.toggle('active', isDark);
    document.getElementById('lightActiveBadge').style.display = isDark ? 'none' : 'inline-flex';
    document.getElementById('darkActiveBadge').style.display = isDark ? 'inline-flex' : 'none';
  }

  function updateStorageSummary() {
    var data = CF.readData();
    var rawSize = 0;
    try {
      rawSize = (localStorage.getItem(CF.DATA_KEY) || '').length;
    } catch (e) {
      rawSize = 0;
    }
    var kb = (rawSize / 1024).toFixed(1);
    document.getElementById('storageSummaryText').innerHTML =
      '<strong>Current Workspace:</strong> ' +
      data.clients.length + ' clients · ' +
      data.projects.length + ' projects · ' +
      data.payments.length + ' payments · ' +
      data.notes.length + ' notes ' +
      '<span style="color:var(--color-text-subtle);">(' + kb + ' KB in localStorage)</span>';
  }
})();
