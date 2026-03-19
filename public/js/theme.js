/**
 * Angel's Shelter – Theme Manager
 * Handles dark/light mode toggle with localStorage persistence.
 * Key: 'as-theme'  Values: 'dark' | 'light'
 */
(function () {
  const KEY = 'as-theme';
  const HTML = document.documentElement;

  // Apply theme immediately (called inline in <head> to prevent flash)
  function applyTheme(theme) {
    if (theme === 'dark') {
      HTML.classList.add('dark');
    } else {
      HTML.classList.remove('dark');
    }
  }

  // Read stored preference or detect system preference
  function getPreference() {
    const stored = localStorage.getItem(KEY);
    if (stored === 'dark' || stored === 'light') return stored;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  // Public toggle function — called by the toggle button in header.html
  window.asToggleTheme = function () {
    const current = HTML.classList.contains('dark') ? 'dark' : 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    localStorage.setItem(KEY, next);
    applyTheme(next);
    // Notify any listeners (e.g. charts, embeds)
    window.dispatchEvent(new CustomEvent('asThemeChanged', { detail: { theme: next } }));
    updateToggleUI(next);
  };

  function updateToggleUI(theme) {
    const sunIcons  = document.querySelectorAll('[data-theme-icon="sun"]');
    const moonIcons = document.querySelectorAll('[data-theme-icon="moon"]');
    sunIcons.forEach(el  => el.classList.toggle('hidden', theme === 'light'));
    moonIcons.forEach(el => el.classList.toggle('hidden', theme === 'dark'));
  }

  // Init
  const pref = getPreference();
  applyTheme(pref);

  document.addEventListener('DOMContentLoaded', function () {
    updateToggleUI(pref);

    // Also listen to OS-level changes while page is open (no stored preference)
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
      if (!localStorage.getItem(KEY)) {
        const t = e.matches ? 'dark' : 'light';
        applyTheme(t);
        updateToggleUI(t);
      }
    });
  });
})();
