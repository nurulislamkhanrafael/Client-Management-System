/* ==========================================================================
   ClientFlow — Login Page Script
   ========================================================================== */

(function () {
  'use strict';

  var CF = window.ClientFlow;

  // Redirect immediately if already authenticated
  if (CF.getSession()) {
    window.location.replace('dashboard.html');
    return;
  }

  document.addEventListener('DOMContentLoaded', function () {
    // Initialize theme toggle icon
    CF.applyTheme(CF.getUI().theme);
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.addEventListener('click', CF.toggleTheme);
    });

    var form = document.getElementById('loginForm');
    var emailInput = document.getElementById('loginEmail');
    var passwordInput = document.getElementById('loginPassword');
    var rememberInput = document.getElementById('rememberMe');
    var alertBox = document.getElementById('loginAlert');
    var alertText = document.getElementById('loginAlertText');
    var fillDemoBtn = document.getElementById('fillDemoBtn');
    var togglePasswordBtn = document.getElementById('togglePasswordBtn');

    // Password visibility toggle
    togglePasswordBtn.innerHTML = CF.ICONS.eye;
    togglePasswordBtn.addEventListener('click', function () {
      var showing = passwordInput.type === 'text';
      passwordInput.type = showing ? 'password' : 'text';
      togglePasswordBtn.innerHTML = showing ? CF.ICONS.eye : CF.ICONS.eyeOff;
      togglePasswordBtn.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
      togglePasswordBtn.setAttribute('title', showing ? 'Show password' : 'Hide password');
      passwordInput.focus();
    });

    // Clear inline error as user types
    [emailInput, passwordInput].forEach(function (input) {
      input.addEventListener('input', function () {
        input.classList.remove('is-invalid');
        var grp = input.closest('.form-group');
        if (grp) grp.classList.remove('has-error');
        alertBox.classList.remove('show');
      });
    });

    // One-click fill demo credentials
    fillDemoBtn.addEventListener('click', function () {
      emailInput.value = CF.DEMO_ACCOUNT.email;
      passwordInput.value = CF.DEMO_ACCOUNT.password;
      CF.clearFormErrors(form);
      alertBox.classList.remove('show');
      CF.showToast('Demo Credentials Ready', 'Click "Sign in to Dashboard" to continue.', 'info');
      document.getElementById('loginSubmitBtn').focus();
    });

    // Form submit
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      CF.clearFormErrors(form);
      alertBox.classList.remove('show');

      var email = emailInput.value.trim();
      var password = passwordInput.value;
      var hasError = false;

      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        CF.setFieldError('loginEmail', 'Please enter a valid email address.');
        hasError = true;
      }
      if (!password) {
        CF.setFieldError('loginPassword', 'Please enter your password.');
        hasError = true;
      }
      if (hasError) return;

      var result = CF.login(email, password, rememberInput.checked);
      if (!result.ok) {
        alertText.textContent = result.error;
        alertBox.classList.add('show');
        return;
      }

      // Ensure sample data exists on very first login
      CF.readData();
      window.location.href = 'dashboard.html';
    });
  });
})();
