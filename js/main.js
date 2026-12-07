// Empyrean Intelligence Site - Client script
// Zero tracking. Zero external dependencies.

(function () {
  'use strict';

  // 1. Copy button functionality for terminal blocks
  function initCopyButtons() {
    const copyButtons = document.querySelectorAll('.copy-btn');
    copyButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        const textToCopy = this.getAttribute('data-clipboard-text') || '';
        if (!textToCopy) return;

        navigator.clipboard.writeText(textToCopy).then(
          function () {
            const originalText = button.textContent;
            button.textContent = 'COPIED';
            button.classList.add('copied');
            setTimeout(function () {
              button.textContent = originalText;
              button.classList.remove('copied');
            }, 1800);
          },
          function () {
            button.textContent = 'FAILED';
            setTimeout(function () {
              button.textContent = 'COPY';
            }, 1800);
          }
        );
      });
    });
  }

  // 2. Theme toggle
  function initThemeToggle() {
    const toggle = document.querySelector('.theme-toggle');
    if (!toggle) return;

    // A saved choice wins; otherwise the site's own world, deep space (dark-first since 2026-12-07, whatever the OS).
    // New key on 2026-12-07: a 'light' saved under the old key 'turing-theme' (when the site followed the OS) must not
    // override the dark default, so the old key is dropped and only a choice made on the dark-first site is kept.
    const THEME_KEY = 'empyrean-theme';
    try { localStorage.removeItem('turing-theme'); } catch (e) { /* storage blocked: nothing saved anyway */ }
    let savedTheme = null;
    try { savedTheme = localStorage.getItem(THEME_KEY); } catch (e) { savedTheme = null; }
    if (savedTheme !== 'light' && savedTheme !== 'dark') savedTheme = null;
    if (savedTheme) {
      document.documentElement.setAttribute('data-theme', savedTheme);
      updateToggleText(toggle, savedTheme);
    } else {
      updateToggleText(toggle, 'dark');
    }

    toggle.addEventListener('click', function () {
      const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
      const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';

      document.documentElement.setAttribute('data-theme', nextTheme);
      try { localStorage.setItem(THEME_KEY, nextTheme); } catch (e) { /* storage blocked: the choice lasts this page */ }
      updateToggleText(toggle, nextTheme);
    });
  }

  function updateToggleText(button, theme) {
    if (button) {
      button.textContent = theme === 'dark' ? 'LIGHT' : 'DARK';
    }
  }

  // 3. Typing effect for hero install command (respecting reduced motion)
  function initTypewriter() {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const typewriterEl = document.querySelector('[data-typewriter]');
    if (!typewriterEl) return;

    const targetText = typewriterEl.getAttribute('data-typewriter');
    if (!targetText) return;

    typewriterEl.textContent = '';
    let index = 0;
    const speed = 25; // ms per char

    function typeChar() {
      if (index < targetText.length) {
        typewriterEl.textContent += targetText.charAt(index);
        index++;
        setTimeout(typeChar, speed);
      }
    }

    // Small delay before starting
    setTimeout(typeChar, 200);
  }

  document.addEventListener('DOMContentLoaded', function () {
    initCopyButtons();
    initThemeToggle();
    initTypewriter();
  });
})();
