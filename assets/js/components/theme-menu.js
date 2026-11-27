const toggle = document.getElementById('mode-toggle');
const menu = document.getElementById(toggle.getAttribute('aria-controls'));
const options = menu.querySelectorAll('button[data-theme-mode]');
const root = document.documentElement;

toggle.addEventListener('shown.bs.dropdown', () => {
  const fancy = root.hasAttribute('data-sidebar-fancy');
  const mode = root.hasAttribute('data-theme-persisted') ? root.dataset.bsTheme : 'system';
  for (const option of options) {
    // Fancy and System both use Chirpy's system theme. Show only the selected option.
    const fancyOption = option.hasAttribute('data-fancy-option');
    const selected = fancy === fancyOption && option.dataset.themeMode === mode;
    option.classList.toggle('active', selected);
    option.setAttribute('aria-pressed', String(selected));
  }
});

menu.addEventListener('click', (event) => {
  const selected = event.target.closest('button[data-theme-mode]');
  if (!menu.contains(selected)) return;

  const fancy = selected.hasAttribute('data-fancy-option');
  root.toggleAttribute('data-sidebar-fancy', fancy);
  if (fancy) localStorage.setItem('sidebar-fancy', 'true');
  else localStorage.removeItem('sidebar-fancy');
}, { capture: true });

toggle.addEventListener('hidden.bs.dropdown', (event) => {
  const selected = event.clickEvent?.target.closest('button[data-theme-mode]');
  if (menu.contains(selected)) toggle.focus({ preventScroll: true });
});
