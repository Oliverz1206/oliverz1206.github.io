const toggle = document.getElementById('mode-toggle');
const menu = document.getElementById(toggle.getAttribute('aria-controls'));
const options = menu.querySelectorAll('button[data-theme-mode]');
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const updateTheme = Theme.update.bind(Theme);
let pendingTheme;

function syncSelection() {
  const mode = pendingTheme?.mode ?? (Theme.isSystemTheme ? Theme.Mode.SYSTEM : Theme.resolvedTheme);
  for (const option of options) {
    const selected = option.dataset.themeMode === mode;
    option.classList.toggle('active', selected);
    option.setAttribute('aria-pressed', String(selected));
  }
}

syncSelection();
toggle.addEventListener('show.bs.dropdown', syncSelection);

// Chirpy handles the menu click and theme preference. Animate the same-page color change.
Theme.update = (mode) => {
  pendingTheme?.transition.skipTransition();
  pendingTheme = undefined;

  const resolved = mode === Theme.Mode.SYSTEM
    ? (systemDark.matches ? Theme.Mode.DARK : Theme.Mode.LIGHT)
    : mode;

  if (!document.startViewTransition || reducedMotion.matches || resolved === Theme.resolvedTheme) {
    updateTheme(mode);
    syncSelection();
    return;
  }

  const transition = document.startViewTransition(() => {
    if (pendingTheme?.transition === transition) {
      pendingTheme = undefined;
      updateTheme(mode);
      syncSelection();
    }
  });
  pendingTheme = { mode, transition };
};

toggle.addEventListener('hidden.bs.dropdown', (event) => {
  const selected = event.clickEvent?.target.closest('button[data-theme-mode]');
  if (menu.contains(selected)) toggle.focus({ preventScroll: true });
});
